import { NextResponse } from 'next/server';
import { rssScheduler } from '@/storage/database/rssScheduler';

/**
 * 定时任务 - 每小时自动抓取 RSS 源
 * 这个API可以由cron job或外部定时器调用
 * 
 * Cron表达式: 0 * * * * (每小时执行)
 * 
 * 部署示例:
 * - Vercel: 在 vercel.json 中配置 cron jobs
 * - Node.js: 使用 node-cron 库
 * - Docker: 使用 crontab 或 Kubernetes CronJob
 * - 云函数: 定时触发器
 */
export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');

    // 简单验证：生产环境应该使用更安全的认证方式
    const cronSecret = process.env.CRON_SECRET || 'cron-secret-123';

    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    console.log('[Cron] Starting scheduled RSS fetch...');

    // 执行完整调度抓取
    const result = await rssScheduler.scheduleFetch({
      maxUsers: 50,
      maxSourcesPerUser: 10,
    });

    console.log('[Cron] Fetch completed:', {
      totalFetched: result.totalFetched,
      successCount: result.successCount,
      errorCount: result.errorCount,
    });

    return NextResponse.json({
      success: true,
      data: result,
      message: `抓取完成：成功 ${result.successCount} 个源，失败 ${result.errorCount} 个源`,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[Cron] Fetch error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : '抓取失败' },
      { status: 500 }
    );
  }
}

/**
 * 手动触发定时任务（仅用于测试）
 * POST /api/cron/fetch
 */
export async function POST(request: Request) {
  try {
    console.log('[Manual] Triggering scheduled RSS fetch...');

    // 执行快速抓取（仅用于测试）
    const result = await rssScheduler.quickFetch(10);

    console.log('[Manual] Fetch completed');

    return NextResponse.json({
      success: true,
      data: result,
      message: '手动抓取完成',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[Manual] Fetch error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : '抓取失败' },
      { status: 500 }
    );
  }
}
