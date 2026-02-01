import { rssFetcher } from './rssFetcher';
import { getDb } from 'coze-coding-dev-sdk';
import { eq, sql, desc } from 'drizzle-orm';
import { users, rssSources, articles } from './shared/schema';

/**
 * 算力优化策略
 * 1. 分批抓取：避免一次性抓取所有源
 * 2. 优先级排序：付费用户 > 活跃用户 > 普通用户
 * 3. 时间间隔：批次之间有延迟
 * 4. 智能调度：优先抓取更新频率高的源
 * 5. 错误重试：失败源自动降级并延迟重试
 */

export interface FetchScheduleConfig {
  batchSize: number; // 每批抓取数量
  batchDelay: number; // 批次延迟（毫秒）
  maxConcurrent: number; // 最大并发数
  priorityOrder: 'premium' | 'active' | 'all'; // 优先级策略
}

export class RSSScheduler {
  private config: FetchScheduleConfig = {
    batchSize: 5, // 每批5个源
    batchDelay: 2000, // 批次间隔2秒
    maxConcurrent: 3, // 最多3个批次并发
    priorityOrder: 'premium', // 默认优先级
  };

  constructor(config?: Partial<FetchScheduleConfig>) {
    if (config) {
      this.config = { ...this.config, ...config };
    }
  }

  /**
   * 获取用户优先级分数
   * 分数越高，优先级越高
   */
  async getUserPriorityScore(userId: string): Promise<number> {
    const db = await getDb();
    const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);

    if (!user.length) return 0;

    const userData = user[0];

    // 优先级计算规则
    let score = 0;

    // 1. 付费用户 +50 分
    if (userData.isPremium) score += 50;

    // 2. 活跃用户（最近7天有登录）+30 分
    if (userData.updatedAt) {
      const daysSinceUpdate = (Date.now() - new Date(userData.updatedAt).getTime()) / (1000 * 60 * 60 * 24);
      if (daysSinceUpdate < 7) score += 30;
    }

    // 3. 订阅源数量（越多越活跃）+ 源数量/2 分
    const sourceCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(rssSources)
      .where(eq(rssSources.userId, userId));
    score += (sourceCount[0]?.count || 0) / 2;

    // 4. 知识库数量（收藏越多越活跃）+ 收藏/5 分
    const knowledgeCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(articles)
      .where(sql`articles.id IN (
        SELECT article_id FROM knowledge_items 
        WHERE user_id = ${userId}
      )`);
    score += (knowledgeCount[0]?.count || 0) / 5;

    return Math.floor(score);
  }

  /**
   * 获取源优先级分数
   * 更新频率高的源优先级更高
   */
  async getSourcePriorityScore(sourceId: string): Promise<number> {
    const db = await getDb();
    const source = await db
      .select()
      .from(rssSources)
      .where(eq(rssSources.id, sourceId))
      .limit(1);

    if (!source.length) return 0;

    const sourceData = source[0];

    // 优先级计算
    let score = 0;

    // 1. 每小时更新 +30 分
    if (sourceData.updateFrequency?.includes('hour')) score += 30;
    // 每日更新 +20 分
    else if (sourceData.updateFrequency?.includes('day')) score += 20;
    // 每周更新 +10 分
    else if (sourceData.updateFrequency?.includes('week')) score += 10;

    // 2. 状态健康 +20 分，错误 -50 分
    if (sourceData.status === 'healthy') score += 20;
    else if (sourceData.status === 'error') score -= 50;

    // 3. 文章数量（越多越有价值）+ 文章数/10 分
    score += (sourceData.articleCount || 0) / 10;

    // 4. 推荐源 +10 分
    if (sourceData.isRecommended) score += 10;

    return Math.floor(score);
  }

  /**
   * 获取所有用户并按优先级排序
   */
  async getUsersByPriority(): Promise<Array<{ userId: string; score: number }>> {
    const db = await getDb();
    const allUsers = await db.select().from(users);

    const userScores = await Promise.all(
      allUsers.map(async (user) => ({
        userId: user.id,
        score: await this.getUserPriorityScore(user.id),
      }))
    );

    // 按分数降序排序
    return userScores.sort((a, b) => b.score - a.score);
  }

  /**
   * 获取用户的 RSS 源并按优先级排序
   */
  async getUserSourcesByPriority(userId: string): Promise<Array<{ sourceId: string; score: number }>> {
    const db = await getDb();
    const sources = await db
      .select()
      .from(rssSources)
      .where(eq(rssSources.userId, userId));

    const sourceScores = await Promise.all(
      sources.map(async (source) => ({
        sourceId: source.id,
        score: await this.getSourcePriorityScore(source.id),
      }))
    );

    // 按分数降序排序
    return sourceScores.sort((a, b) => b.score - a.score);
  }

  /**
   * 执行智能调度抓取
   */
  async scheduleFetch(options?: {
    maxUsers?: number; // 最多抓取多少用户的源
    maxSourcesPerUser?: number; // 每个用户最多抓取多少源
  }): Promise<{
    totalFetched: number;
    successCount: number;
    errorCount: number;
    details: Array<{ sourceId: string; success: boolean; articlesCount: number }>;
  }> {
    const { maxUsers = 50, maxSourcesPerUser = 20 } = options || {};

    const usersByPriority = await this.getUsersByPriority();
    const selectedUsers = usersByPriority.slice(0, maxUsers);

    let totalFetched = 0;
    let successCount = 0;
    let errorCount = 0;
    const details: Array<{ sourceId: string; success: boolean; articlesCount: number }> = [];

    for (const { userId } of selectedUsers) {
      const sourcesByPriority = await this.getUserSourcesByPriority(userId);
      const selectedSources = sourcesByPriority.slice(0, maxSourcesPerUser);
      const sourceIds = selectedSources.map((s) => s.sourceId);

      // 分批抓取
      for await (const { sourceId, result } of rssFetcher.fetchRSSBatch(
        sourceIds,
        this.config.batchSize,
        this.config.batchDelay
      )) {
        totalFetched++;
        if (result.success) {
          successCount++;
          console.log(`✅ 源 ${sourceId} 抓取成功，新增 ${result.articlesCount} 篇文章`);
        } else {
          errorCount++;
          console.log(`❌ 源 ${sourceId} 抓取失败: ${result.error}`);
        }

        details.push({
          sourceId,
          success: result.success,
          articlesCount: result.articlesCount || 0,
        });
      }
    }

    return {
      totalFetched,
      successCount,
      errorCount,
      details,
    };
  }

  /**
   * 快速抓取（仅抓取高优先级源）
   * 用于快速响应或演示
   */
  async quickFetch(limit: number = 10): Promise<any> {
    const db = await getDb();

    // 获取更新频率最高的源
    const sources = await db
      .select({ id: rssSources.id })
      .from(rssSources)
      .where(eq(rssSources.status, 'healthy'))
      .orderBy(desc(rssSources.articleCount))
      .limit(limit);

    const sourceIds = sources.map((s) => s.id);

    const results = [];
    for await (const { sourceId, result } of rssFetcher.fetchRSSBatch(
      sourceIds,
      this.config.batchSize,
      this.config.batchDelay
    )) {
      results.push({ sourceId, result });
    }

    return results;
  }
}

export const rssScheduler = new RSSScheduler();
