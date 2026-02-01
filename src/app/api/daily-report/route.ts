import { NextResponse } from 'next/server';
import { getDb } from 'coze-coding-dev-sdk';
import { articles, rssSources } from '@/storage/database/shared/schema';
import { desc, eq } from 'drizzle-orm';

/**
 * 获取日报数据
 * GET /api/daily-report
 */
export async function GET() {
  try {
    const db = await getDb();

    // 获取所有文章及其源信息
    const allArticles = await db
      .select({
        id: articles.id,
        title: articles.title,
        url: articles.url,
        summary: articles.summary,
        content: articles.content,
        author: articles.author,
        publishedAt: articles.publishedAt,
        sourceName: rssSources.name,
        sourceCategory: rssSources.category,
      })
      .from(articles)
      .leftJoin(rssSources, eq(articles.sourceId, rssSources.id))
      .orderBy(desc(articles.publishedAt))
      .limit(100); // 限制最近 100 篇文章

    // 按分类组织文章
    const categoryMap = new Map<string, any[]>();

    for (const article of allArticles) {
      const category = article.sourceCategory || '其他';
      if (!categoryMap.has(category)) {
        categoryMap.set(category, []);
      }
      categoryMap.get(category)?.push({
        id: article.id,
        title: article.title,
        source: article.sourceName || '未知来源',
        publishedAt: article.publishedAt || new Date(),
        summary: article.summary || '',
        url: article.url,
      });
    }

    // 构建日报数据
    const categories = Array.from(categoryMap.entries()).map(([name, articles]) => ({
      name,
      summary: `${name} 分类下共 ${articles.length} 篇最新文章`,
      comment: `从 ${name} 相关的 RSS 源中聚合的最新内容`,
      articles,
    }));

    const report = {
      id: '1',
      date: new Date().toISOString().split('T')[0],
      categories,
    };

    return NextResponse.json({
      success: true,
      data: report,
    });
  } catch (error) {
    console.error('Get daily report error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : '获取日报失败' },
      { status: 500 }
    );
  }
}
