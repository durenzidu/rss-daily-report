import { NextResponse } from 'next/server';
import { rssScheduler } from '@/storage/database/rssScheduler';
import { rssFetcher } from '@/storage/database/rssFetcher';
import { getDb } from 'coze-coding-dev-sdk';
import { eq, desc } from 'drizzle-orm';
import { rssSources } from '@/storage/database/shared/schema';

/**
 * 手动触发 RSS 抓取
 * POST /api/fetch
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { mode = 'quick', sourceId, limit = 10 } = body;

    let result;

    if (mode === 'single' && sourceId) {
      // 抓取单个源
      result = await rssFetcher.fetchRSSSource(sourceId);
    } else if (mode === 'quick') {
      // 快速抓取（仅抓取高优先级源）
      result = await rssScheduler.quickFetch(limit);

      // 如果数据库为空，返回提示
      if (Array.isArray(result) && result.length === 0) {
        return NextResponse.json({
          success: true,
          data: [],
          message: '数据库中没有 RSS 源，请先初始化推荐源',
          needInit: true,
          timestamp: new Date().toISOString(),
        });
      }
    } else if (mode === 'full') {
      // 完整调度抓取
      result = await rssScheduler.scheduleFetch();
    } else {
      return NextResponse.json(
        { error: 'Invalid mode. Use: quick, single, or full' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('RSS fetch error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch RSS' },
      { status: 500 }
    );
  }
}

/**
 * 获取抓取状态
 * GET /api/fetch
 */
export async function GET() {
  try {
    const db = await getDb();

    const sources = await db
      .select({
        id: rssSources.id,
        name: rssSources.name,
        status: rssSources.status,
        lastUpdated: rssSources.lastUpdated,
        articleCount: rssSources.articleCount,
        lastError: rssSources.lastError,
      })
      .from(rssSources)
      .orderBy(desc(rssSources.lastUpdated))
      .limit(20);

    return NextResponse.json({
      success: true,
      data: sources,
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch status' },
      { status: 500 }
    );
  }
}
