'use client';

import { useState, useEffect } from 'react';
import {
  Clock,
  Play,
  Pause,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';

export default function CronPage() {
  const [isRunning, setIsRunning] = useState(false);
  const [lastRun, setLastRun] = useState<string | null>(null);
  const [nextRun, setNextRun] = useState<string | null>(null);
  const [stats, setStats] = useState({
    totalFetched: 0,
    successCount: 0,
    errorCount: 0,
  });

  useEffect(() => {
    // 计算下次运行时间（假设每小时运行）
    const now = new Date();
    const nextRunTime = new Date(now);
    nextRunTime.setHours(now.getHours() + 1, 0, 0, 0);
    setNextRun(nextRunTime.toLocaleString('zh-CN'));

    // 从localStorage获取最后运行时间
    const storedLastRun = localStorage.getItem('last_cron_run');
    if (storedLastRun) {
      setLastRun(new Date(storedLastRun).toLocaleString('zh-CN'));
    }
  }, []);

  const handleRunNow = async () => {
    setIsRunning(true);
    toast.info('开始定时任务抓取...');

    try {
      const response = await fetch('/api/cron/fetch', {
        method: 'POST',
      });

      const data = await response.json();

      if (response.ok) {
        const successCount = data.data?.filter((item: any) => item.result.success).length || 0;
        const errorCount = data.data?.filter((item: any) => !item.result.success).length || 0;

        setStats({
          totalFetched: data.data?.length || 0,
          successCount,
          errorCount,
        });

        const now = new Date().toISOString();
        setLastRun(new Date(now).toLocaleString('zh-CN'));
        localStorage.setItem('last_cron_run', now);

        toast.success(`抓取完成！成功 ${successCount} 个源，失败 ${errorCount} 个源`);
      } else {
        toast.error(data.error || '定时任务执行失败');
      }
    } catch (error) {
      toast.error('网络错误，请稍后重试');
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* 头部 */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">定时任务管理</h1>
        <p className="text-muted-foreground">
          管理定时抓取任务，确保 RSS 源内容及时更新
        </p>
      </div>

      {/* 任务状态卡片 */}
      <div className="grid gap-6 md:grid-cols-2 mb-8">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <Clock className="h-5 w-5" />
                定时抓取任务
              </CardTitle>
              <Badge variant={isRunning ? 'default' : 'secondary'}>
                {isRunning ? '运行中' : '待运行'}
              </Badge>
            </div>
            <CardDescription>
              每小时自动抓取所有活跃的 RSS 源，确保内容及时更新
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">执行频率</span>
                <span className="font-medium">每小时（0分钟）</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">最后运行</span>
                <span className="font-medium">
                  {lastRun || '暂无记录'}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">下次运行</span>
                <span className="font-medium flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {nextRun || '计算中...'}
                </span>
              </div>
              <div className="pt-4 border-t">
                <Button
                  onClick={handleRunNow}
                  disabled={isRunning}
                  className="w-full"
                >
                  {isRunning ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      执行中...
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 mr-2" />
                      立即执行
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <RefreshCw className="h-5 w-5" />
              最近执行统计
            </CardTitle>
            <CardDescription>
              最近一次任务执行的详细统计信息
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="text-2xl font-bold">{stats.totalFetched}</div>
                  <div className="text-xs text-muted-foreground mt-1">总源数</div>
                </div>
                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{stats.successCount}</div>
                  <div className="text-xs text-muted-foreground mt-1 flex items-center justify-center gap-1">
                    <CheckCircle2 className="h-3 w-3" />
                    成功
                  </div>
                </div>
                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="text-2xl font-bold text-red-600">{stats.errorCount}</div>
                  <div className="text-xs text-muted-foreground mt-1 flex items-center justify-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    失败
                  </div>
                </div>
              </div>

              {stats.totalFetched > 0 && (
                <Alert>
                  <CheckCircle2 className="h-4 w-4" />
                  <AlertDescription>
                    最近一次任务已成功执行，成功率:{' '}
                    {((stats.successCount / stats.totalFetched) * 100).toFixed(1)}%
                  </AlertDescription>
                </Alert>
              )}

              {stats.totalFetched === 0 && (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    暂无执行记录，点击"立即执行"开始第一次抓取
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 配置说明 */}
      <Card>
        <CardHeader>
          <CardTitle>配置说明</CardTitle>
          <CardDescription>
            定时任务在不同环境中的部署配置方法
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-medium mb-2">Vercel 部署</h4>
              <pre className="text-xs bg-muted p-4 rounded-lg overflow-x-auto">
{`// vercel.json
{
  "crons": [
    {
      "path": "/api/cron/fetch",
      "schedule": "0 * * * *"
    }
  ]
}`}
              </pre>
            </div>

            <div>
              <h4 className="font-medium mb-2">Node.js (使用 node-cron)</h4>
              <pre className="text-xs bg-muted p-4 rounded-lg overflow-x-auto">
{`import cron from 'node-cron';

// 每小时执行一次
cron.schedule('0 * * * *', async () => {
  const response = await fetch('http://localhost:5000/api/cron/fetch', {
    headers: {
      'Authorization': 'Bearer YOUR_CRON_SECRET'
    }
  });
  const data = await response.json();
  console.log('Cron job result:', data);
});`}
              </pre>
            </div>

            <div>
              <h4 className="font-medium mb-2">Crontab (Linux/Mac)</h4>
              <pre className="text-xs bg-muted p-4 rounded-lg overflow-x-auto">
{`# 编辑 crontab
crontab -e

# 添加定时任务（每小时执行）
0 * * * * curl -X GET http://your-domain.com/api/cron/fetch \\
  -H "Authorization: Bearer YOUR_CRON_SECRET"`}
              </pre>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
