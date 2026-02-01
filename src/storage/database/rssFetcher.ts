import Parser from 'rss-parser';
import { getDb } from 'coze-coding-dev-sdk';
import { LLMClient, Config } from 'coze-coding-dev-sdk';
import { eq, desc, sql } from 'drizzle-orm';
import { rssSources, articles, type InsertArticle } from './shared/schema';

const parser = new Parser({
  timeout: 10000, // 10秒超时
  customFields: {
    item: ['pubDate', 'author'],
  },
});

// 初始化 LLM 客户端（用于摘要翻译）
const llmConfig = new Config();
const llmClient = new LLMClient(llmConfig);

/**
 * RSS 抓取服务
 */
export class RSSFetcher {
  /**
   * 翻译摘要为中文
   */
  private async translateSummary(text: string): Promise<string> {
    try {
      // 如果文本很短或者已经是中文，直接返回
      if (!text || text.length < 10) return text;

      // 简单检测是否包含中文字符
      const hasChinese = /[\u4e00-\u9fa5]/.test(text);
      if (hasChinese) return text;

      // 使用 LLM 翻译
      const messages = [
        {
          role: 'system' as const,
          content: '你是一个专业的翻译。将英文摘要翻译成简洁的中文摘要，保持原意，不要添加额外内容。控制在 200 字以内。',
        },
        {
          role: 'user' as const,
          content: `请翻译以下英文摘要：\n\n${text.substring(0, 1000)}`,
        },
      ];

      const response = await llmClient.invoke(messages, {
        model: 'doubao-seed-1-6-flash-250615',
        temperature: 0.3,
      });

      return response.content.trim() || text;
    } catch (error) {
      console.error('Translation error:', error);
      return text; // 翻译失败时返回原文
    }
  }

  /**
   * 抓取单个 RSS 源
   */
  async fetchRSSSource(sourceId: string): Promise<{
    success: boolean;
    articlesCount: number;
    error?: string;
  }> {
    const db = await getDb();

    try {
      // 获取 RSS 源信息
      const sources = await db.select().from(rssSources).where(eq(rssSources.id, sourceId));
      const source = sources[0];

      if (!source) {
        return { success: false, articlesCount: 0, error: 'RSS 源不存在' };
      }

      // 更新状态为同步中
      await db
        .update(rssSources)
        .set({ status: 'syncing' })
        .where(eq(rssSources.id, sourceId));

      // 抓取 RSS feed
      const feed = await parser.parseURL(source.url);

      let addedCount = 0;

      // 处理每篇文章
      for (const item of feed.items) {
        if (!item.link || !item.title) continue;

        // 去重检查：检查 URL 是否已存在
        const existing = await db
          .select()
          .from(articles)
          .where(eq(articles.url, item.link))
          .limit(1);

        if (existing.length > 0) continue; // 已存在，跳过

        // 提取文章内容（如果有的话）
        const content = item.contentSnippet || item.content || item.summary || '';

        // 翻译摘要为中文
        const translatedSummary = await this.translateSummary(content.substring(0, 500));

        // 解析发布时间
        const publishedAt = item.pubDate ? new Date(item.pubDate) : new Date();

        // 插入新文章
        const newArticle: InsertArticle = {
          sourceId: source.id,
          title: item.title,
          url: item.link,
          content: content.substring(0, 5000), // 限制长度
          summary: translatedSummary, // 使用翻译后的摘要
          author: item.author || item.creator || feed.title || 'Unknown',
          publishedAt,
        };

        await db.insert(articles).values(newArticle);
        addedCount++;
      }

      // 更新 RSS 源状态
      await db
        .update(rssSources)
        .set({
          status: 'healthy',
          lastUpdated: new Date(),
          lastError: null,
          articleCount: sql`(
            SELECT COUNT(*) 
            FROM ${articles} 
            WHERE source_id = ${source.id}
          )`,
        })
        .where(eq(rssSources.id, sourceId));

      return { success: true, articlesCount: addedCount };
    } catch (error) {
      // 更新错误状态
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      await db
        .update(rssSources)
        .set({
          status: 'error',
          lastError: errorMessage,
        })
        .where(eq(rssSources.id, sourceId));

      return { success: false, articlesCount: 0, error: errorMessage };
    }
  }

  /**
   * 批量抓取 RSS 源（带限制）
   * @param sourceIds 要抓取的源 ID 列表
   * @param batchSize 每批抓取的数量
   * @param delay 批次之间的延迟（毫秒）
   */
  async *fetchRSSBatch(
    sourceIds: string[],
    batchSize: number = 5,
    delay: number = 1000
  ): AsyncGenerator<{ sourceId: string; result: any }> {
    for (let i = 0; i < sourceIds.length; i += batchSize) {
      const batch = sourceIds.slice(i, i + batchSize);

      // 并发抓取当前批次
      const results = await Promise.all(
        batch.map(async (sourceId) => ({
          sourceId,
          result: await this.fetchRSSSource(sourceId),
        }))
      );

      for (const result of results) {
        yield result;
      }

      // 延迟后继续下一批
      if (i + batchSize < sourceIds.length) {
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  /**
   * 获取所有活跃的 RSS 源（状态为 healthy 或超过 24 小时未更新的 error 源）
   */
  async getActiveSources(): Promise<string[]> {
    const db = await getDb();

    const sources = await db
      .select({ id: rssSources.id })
      .from(rssSources)
      .where(
        sql`${rssSources.status} = 'healthy' OR 
             (${rssSources.status} = 'error' AND ${rssSources.lastUpdated} < NOW() - INTERVAL '24 hours')`
      );

    return sources.map((s) => s.id);
  }

  /**
   * 根据用户优先级获取 RSS 源
   * @param userId 用户 ID
   * @param limit 限制数量
   */
  async getUserSourcesByPriority(userId: string, limit: number = 10): Promise<string[]> {
    const db = await getDb();

    // TODO: 实现用户优先级逻辑
    // 当前简单返回用户的健康源
    const sources = await db
      .select({ id: rssSources.id })
      .from(rssSources)
      .where(eq(rssSources.userId, userId))
      .limit(limit);

    return sources.map((s) => s.id);
  }
}

export const rssFetcher = new RSSFetcher();
