import { NextResponse } from 'next/server';
import { getDb } from 'coze-coding-dev-sdk';
import { LLMClient, Config } from 'coze-coding-dev-sdk';
import { articles } from '@/storage/database/shared/schema';
import { desc, lt, eq, sql } from 'drizzle-orm';

/**
 * 批量翻译文章摘要为中文
 * POST /api/articles/translate-summaries
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { limit = 50 } = body; // 默认每次翻译 50 篇文章

    const db = await getDb();
    const llmConfig = new Config();
    const llmClient = new LLMClient(llmConfig);

    // 获取需要翻译的文章（英文摘要，且不为空）
    const allArticles = await db
      .select()
      .from(articles)
      .where(
        // 简单判断：包含英文字符且不包含中文字符
        sql`summary ~ '[a-zA-Z]' AND NOT summary ~ '[\u4e00-\u9fa5]'`
      )
      .limit(limit);

    if (allArticles.length === 0) {
      return NextResponse.json({
        success: true,
        message: '没有需要翻译的英文摘要',
        data: { count: 0 },
      });
    }

    let translatedCount = 0;
    const results = [];

    for (const article of allArticles) {
      try {
        if (!article.summary || article.summary.length < 10) {
          continue;
        }

        const messages = [
          {
            role: 'system' as const,
            content: '你是一个专业的翻译。将英文摘要翻译成简洁的中文摘要，保持原意，不要添加额外内容。控制在 200 字以内。',
          },
          {
            role: 'user' as const,
            content: `请翻译以下英文摘要：\n\n${article.summary.substring(0, 1000)}`,
          },
        ];

        const response = await llmClient.invoke(messages, {
          model: 'doubao-seed-1-6-flash-250615',
          temperature: 0.3,
        });

        // 更新文章摘要
        await db
          .update(articles)
          .set({ summary: response.content.trim() })
          .where(eq(articles.id, article.id));

        translatedCount++;
        results.push({
          id: article.id,
          title: article.title,
          original: article.summary,
          translated: response.content.trim(),
        });

        // 稍微延迟，避免频繁调用
        if (translatedCount < allArticles.length) {
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      } catch (error) {
        console.error(`Failed to translate article ${article.id}:`, error);
      }
    }

    return NextResponse.json({
      success: true,
      message: `成功翻译 ${translatedCount} 篇文章的摘要`,
      data: {
        total: allArticles.length,
        translated: translatedCount,
        results: results.slice(0, 10), // 只返回前 10 个结果
      },
    });
  } catch (error) {
    console.error('Batch translate error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : '批量翻译失败' },
      { status: 500 }
    );
  }
}
