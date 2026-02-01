import { NextResponse } from 'next/server';
import { getDb } from 'coze-coding-dev-sdk';
import { rssSources, users } from '@/storage/database/shared/schema';
import { sql } from 'drizzle-orm';

/**
 * 初始化推荐 RSS 源到数据库
 * POST /api/init/sources
 */
export async function POST() {
  try {
    const db = await getDb();

    // 检查是否已经初始化
    const existingSources = await db.select().from(rssSources).limit(1);

    if (existingSources.length > 0) {
      return NextResponse.json({
        success: true,
        message: '数据库已初始化',
        data: { count: existingSources.length },
      });
    }

    // 为演示目的，使用一个固定的用户ID（在实际应用中应该从认证获取）
    const demoUserId = 'demo-user-001';

    // 检查并创建演示用户
    const existingUser = await db.select().from(users).where(sql`id = ${demoUserId}`);
    if (!existingUser || existingUser.length === 0) {
      await db.insert(users).values({
        id: demoUserId,
        email: 'demo@example.com',
        name: '演示用户',
        password: 'demo123', // 实际应用中应该使用 bcrypt 加密
      });
    }

    // 推荐的 RSS 源列表
    const recommendedSources = [
      // 模型相关
      { name: 'OpenAI Blog', url: 'https://openai.com/blog/rss.xml', category: '模型', updateFrequency: '每周', isRecommended: true },
      { name: 'Google AI Blog', url: 'https://ai.googleblog.com/feeds/posts/default', category: '模型', updateFrequency: '每周', isRecommended: true },
      { name: 'Anthropic Blog', url: 'https://www.anthropic.com/feed', category: '模型', updateFrequency: '每周', isRecommended: true },

      // 硬件相关
      { name: 'NVIDIA Blog', url: 'https://blogs.nvidia.com/feed/', category: '硬件', updateFrequency: '每周', isRecommended: true },

      // 产品相关
      { name: 'Product Hunt', url: 'https://www.producthunt.com/feed', category: '产品', updateFrequency: '每日', isRecommended: true },
      { name: 'Adobe Blog', url: 'https://www.adobe.com/blog/rss.xml', category: '产品', updateFrequency: '每周', isRecommended: true },

      // 大厂相关
      { name: 'Google Blog', url: 'https://blog.google/rss/', category: '大厂', updateFrequency: '每日', isRecommended: true },
      { name: 'Microsoft Blog', url: 'https://blogs.microsoft.com/feed/', category: '大厂', updateFrequency: '每日', isRecommended: true },
      { name: 'Meta AI Blog', url: 'https://ai.meta.com/blog/', category: '大厂', updateFrequency: '每周', isRecommended: true },

      // 综合/资讯
      { name: 'VentureBeat AI', url: 'https://venturebeat.com/ai/feed/', category: '模型', updateFrequency: '每日', isRecommended: true },
      { name: 'TechCrunch AI', url: 'https://techcrunch.com/category/artificial-intelligence/feed/', category: '模型', updateFrequency: '每日', isRecommended: true },
    ];

    // 插入推荐源
    const insertedSources = await db
      .insert(rssSources)
      .values(
        recommendedSources.map((source) => ({
          userId: demoUserId,
          ...source,
          status: 'healthy',
        }))
      )
      .returning();

    return NextResponse.json({
      success: true,
      message: `成功初始化 ${insertedSources.length} 个推荐源`,
      data: {
        count: insertedSources.length,
        sources: insertedSources,
      },
    });
  } catch (error) {
    console.error('Init sources error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : '初始化失败' },
      { status: 500 }
    );
  }
}

/**
 * 获取数据库中的 RSS 源
 * GET /api/init/sources
 */
export async function GET() {
  try {
    const db = await getDb();

    const sources = await db.select().from(rssSources);

    return NextResponse.json({
      success: true,
      data: sources,
    });
  } catch (error) {
    return NextResponse.json(
      { error: '获取源列表失败' },
      { status: 500 }
    );
  }
}
