'use client';

import { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  MoreVertical,
  Trash2,
  RefreshCw,
  Star,
  Globe,
  Zap,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Info,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';

interface RSSSource {
  id: string;
  name: string;
  url: string;
  category: string;
  updateFrequency: string;
  status: 'healthy' | 'error' | 'syncing';
  lastUpdated: string;
  articleCount: number;
  isRecommended?: boolean;
}

// 模拟数据
const mockSources: RSSSource[] = [
  {
    id: '1',
    name: 'TechCrunch',
    url: 'https://techcrunch.com/feed/',
    category: '科技',
    updateFrequency: '每小时',
    status: 'healthy',
    lastUpdated: '10 分钟前',
    articleCount: 5,
  },
  {
    id: '2',
    name: '阮一峰的网络日志',
    url: 'https://www.ruanyifeng.com/blog/atom.xml',
    category: '技术博客',
    updateFrequency: '每周',
    status: 'healthy',
    lastUpdated: '2 小时前',
    articleCount: 1,
    isRecommended: true,
  },
  {
    id: '3',
    name: 'Hacker News',
    url: 'https://news.ycombinator.com/rss',
    category: '科技',
    updateFrequency: '每小时',
    status: 'healthy',
    lastUpdated: '10 分钟前',
    articleCount: 25,
  },
  {
    id: '4',
    name: '36氪',
    url: 'https://36kr.com/feed',
    category: '科技资讯',
    updateFrequency: '每小时',
    status: 'healthy',
    lastUpdated: '5 分钟前',
    articleCount: 12,
    isRecommended: true,
  },
];

const recommendedSources: RSSSource[] = [
  // 模型相关
  {
    id: '5',
    name: 'OpenAI Blog',
    url: 'https://openai.com/blog/rss.xml',
    category: '模型',
    updateFrequency: '每周',
    status: 'healthy',
    lastUpdated: '1 天前',
    articleCount: 5,
    isRecommended: true,
  },
  {
    id: '6',
    name: 'DeepSeek Blog',
    url: 'https://www.deepseek.com/blog/rss',
    category: '模型',
    updateFrequency: '每周',
    status: 'healthy',
    lastUpdated: '2 天前',
    articleCount: 3,
    isRecommended: true,
  },
  {
    id: '7',
    name: 'Google AI Blog',
    url: 'https://ai.googleblog.com/feeds/posts/default',
    category: '模型',
    updateFrequency: '每周',
    status: 'healthy',
    lastUpdated: '3 天前',
    articleCount: 8,
    isRecommended: true,
  },
  {
    id: '8',
    name: 'Anthropic Blog',
    url: 'https://www.anthropic.com/feed',
    category: '模型',
    updateFrequency: '每周',
    status: 'healthy',
    lastUpdated: '1 周前',
    articleCount: 4,
    isRecommended: true,
  },

  // 硬件相关
  {
    id: '9',
    name: 'NVIDIA Blog',
    url: 'https://blogs.nvidia.com/feed/',
    category: '硬件',
    updateFrequency: '每周',
    status: 'healthy',
    lastUpdated: '2 天前',
    articleCount: 6,
    isRecommended: true,
  },
  {
    id: '10',
    name: 'AMD AI Blog',
    url: 'https://blogs.amd.com/artificial-intelligence/feed/',
    category: '硬件',
    updateFrequency: '每周',
    status: 'healthy',
    lastUpdated: '1 周前',
    articleCount: 3,
    isRecommended: true,
  },

  // 产品相关
  {
    id: '11',
    name: 'Product Hunt RSS',
    url: 'https://www.producthunt.com/feed',
    category: '产品',
    updateFrequency: '每日',
    status: 'healthy',
    lastUpdated: '3 小时前',
    articleCount: 20,
    isRecommended: true,
  },
  {
    id: '12',
    name: 'Adobe Blog',
    url: 'https://www.adobe.com/blog/rss.xml',
    category: '产品',
    updateFrequency: '每周',
    status: 'healthy',
    lastUpdated: '1 周前',
    articleCount: 5,
    isRecommended: true,
  },
  {
    id: '13',
    name: 'Notion Blog',
    url: 'https://www.notion.so/blog/rss.xml',
    category: '产品',
    updateFrequency: '每周',
    status: 'healthy',
    lastUpdated: '2 周前',
    articleCount: 4,
    isRecommended: true,
  },

  // 大厂相关
  {
    id: '14',
    name: 'Google Blog',
    url: 'https://blog.google/rss/',
    category: '大厂',
    updateFrequency: '每日',
    status: 'healthy',
    lastUpdated: '5 小时前',
    articleCount: 15,
    isRecommended: true,
  },
  {
    id: '15',
    name: 'Microsoft Blog',
    url: 'https://blogs.microsoft.com/feed/',
    category: '大厂',
    updateFrequency: '每日',
    status: 'healthy',
    lastUpdated: '4 小时前',
    articleCount: 12,
    isRecommended: true,
  },
  {
    id: '16',
    name: 'Meta AI Blog',
    url: 'https://ai.meta.com/blog/',
    category: '大厂',
    updateFrequency: '每周',
    status: 'healthy',
    lastUpdated: '1 周前',
    articleCount: 6,
    isRecommended: true,
  },
  {
    id: '17',
    name: 'Apple Machine Learning',
    url: 'https://machinelearning.apple.com/feed.xml',
    category: '大厂',
    updateFrequency: '每月',
    status: 'healthy',
    lastUpdated: '1 个月前',
    articleCount: 2,
    isRecommended: true,
  },

  // 综合/资讯
  {
    id: '18',
    name: 'VentureBeat AI',
    url: 'https://venturebeat.com/ai/feed/',
    category: '模型',
    updateFrequency: '每日',
    status: 'healthy',
    lastUpdated: '2 小时前',
    articleCount: 10,
    isRecommended: true,
  },
  {
    id: '19',
    name: 'TechCrunch AI',
    url: 'https://techcrunch.com/category/artificial-intelligence/feed/',
    category: '模型',
    updateFrequency: '每日',
    status: 'healthy',
    lastUpdated: '1 小时前',
    articleCount: 8,
    isRecommended: true,
  },
  {
    id: '20',
    name: 'MIT Technology Review AI',
    url: 'https://www.technologyreview.com/topic/artificial-intelligence/feed/',
    category: '模型',
    updateFrequency: '每周',
    status: 'healthy',
    lastUpdated: '3 天前',
    articleCount: 5,
    isRecommended: true,
  },
];

export default function SourcesPage() {
  const [sources, setSources] = useState<RSSSource[]>(mockSources);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newSourceUrl, setNewSourceUrl] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshingSourceId, setRefreshingSourceId] = useState<string | null>(null);
  const [needInit, setNeedInit] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);

  // 加载真实的 RSS 源数据
  useEffect(() => {
    loadSources();
  }, []);

  const loadSources = async () => {
    try {
      const response = await fetch('/api/init/sources');
      const data = await response.json();

      if (response.ok && data.success && Array.isArray(data.data)) {
        setSources(data.data);
        // 如果数据库中没有源，显示初始化提示
        if (data.data.length === 0) {
          setNeedInit(true);
        }
      }
    } catch (error) {
      console.error('Failed to load sources:', error);
    }
  };

  const filteredSources = sources.filter(
    (source) =>
      source.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      source.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
      source.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const categories = Array.from(new Set(sources.map((s) => s.category)));

  const getStatusIcon = (status: RSSSource['status']) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'syncing':
        return <RefreshCw className="h-4 w-4 text-blue-500 animate-spin" />;
    }
  };

  const handleAddSource = () => {
    if (!newSourceUrl.trim()) return;

    const newSource: RSSSource = {
      id: Date.now().toString(),
      name: new URL(newSourceUrl).hostname,
      url: newSourceUrl,
      category: '未分类',
      updateFrequency: '未知',
      status: 'syncing',
      lastUpdated: '刚刚',
      articleCount: 0,
    };

    setSources([newSource, ...sources]);
    setNewSourceUrl('');
    setIsAddDialogOpen(false);
  };

  const handleDeleteSource = (id: string) => {
    setSources(sources.filter((s) => s.id !== id));
  };

  const handleSubscribeRecommended = (source: RSSSource) => {
    if (sources.find((s) => s.url === source.url)) {
      return; // 已订阅
    }
    setSources([{ ...source, isRecommended: false }, ...sources]);
  };

  // 刷新单个源
  const handleRefreshSource = async (sourceId: string) => {
    setRefreshingSourceId(sourceId);

    // 更新状态为同步中
    setSources(sources.map(s =>
      s.id === sourceId ? { ...s, status: 'syncing' as const } : s
    ));

    try {
      const response = await fetch('/api/fetch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'single', sourceId }),
      });

      const data = await response.json();

      if (response.ok && data.data.success) {
        toast.success(`成功抓取 ${data.data.articlesCount} 篇新文章`);
        setSources(sources.map(s =>
          s.id === sourceId ? {
            ...s,
            status: 'healthy' as const,
            lastUpdated: '刚刚',
            articleCount: s.articleCount + data.data.articlesCount,
          } : s
        ));
      } else {
        toast.error(data.error || '抓取失败');
        setSources(sources.map(s =>
          s.id === sourceId ? { ...s, status: 'error' as const } : s
        ));
      }
    } catch (error) {
      toast.error('网络错误，请稍后重试');
      setSources(sources.map(s =>
        s.id === sourceId ? { ...s, status: 'error' as const } : s
      ));
    } finally {
      setRefreshingSourceId(null);
    }
  };

  // 刷新所有源
  const handleRefreshAll = async () => {
    setIsRefreshing(true);
    toast.info('开始抓取，请稍候...');

    try {
      const response = await fetch('/api/fetch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'quick', limit: 10 }),
      });

      const data = await response.json();

      if (response.ok) {
        // 检查是否需要初始化
        if (data.needInit) {
          setNeedInit(true);
          toast.info('数据库中没有 RSS 源，请先初始化推荐源');
          setIsRefreshing(false);
          return;
        }

        const totalArticles = data.data?.reduce((sum: number, item: any) =>
          sum + (item.result.articlesCount || 0), 0
        ) || 0;
        const successCount = data.data?.filter((item: any) => item.result.success).length || 0;

        toast.success(`抓取完成！成功 ${successCount} 个源，共 ${totalArticles} 篇新文章`);

        // 更新所有源的状态（模拟更新时间）
        setSources(sources.map(s => ({
          ...s,
          lastUpdated: '刚刚',
        })));
      } else {
        toast.error(data.error || '抓取失败');
      }
    } catch (error) {
      toast.error('网络错误，请稍后重试');
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleInitSources = async () => {
    setIsInitializing(true);
    toast.info('正在初始化推荐源...');

    try {
      const response = await fetch('/api/init/sources', {
        method: 'POST',
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(`成功添加 ${data.data.count} 个推荐源`);
        setNeedInit(false);

        // 刷新页面以加载新数据
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } else {
        toast.error(data.error || '初始化失败');
      }
    } catch (error) {
      toast.error('网络错误，请稍后重试');
    } finally {
      setIsInitializing(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* 头部 */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">RSS 源管理</h1>
        <p className="text-muted-foreground">
          管理你的 RSS 订阅源，发现优质内容
        </p>
      </div>

      {/* 初始化提示 */}
      {needInit && (
        <Alert className="mb-6" variant="default">
          <Info className="h-4 w-4" />
          <AlertTitle>数据库中没有 RSS 源</AlertTitle>
          <AlertDescription className="flex items-center gap-2">
            点击下方按钮初始化推荐源，或手动添加 RSS 源。
            <Button
              size="sm"
              onClick={handleInitSources}
              disabled={isInitializing}
              className="ml-2"
            >
              {isInitializing ? '初始化中...' : '初始化推荐源'}
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="my-sources" className="space-y-6">
        <TabsList className="w-full md:w-auto">
          <TabsTrigger value="my-sources">我的订阅</TabsTrigger>
          <TabsTrigger value="recommended">推荐源</TabsTrigger>
        </TabsList>

        {/* 我的订阅 */}
        <TabsContent value="my-sources" className="space-y-6">
          {/* 工具栏 */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="搜索 RSS 源..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button
              onClick={handleRefreshAll}
              disabled={isRefreshing}
              className="shrink-0"
            >
              {isRefreshing ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4 mr-2" />
              )}
              刷新所有源
            </Button>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="shrink-0">
                  <Plus className="h-4 w-4 mr-2" />
                  添加 RSS 源
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>添加 RSS 源</DialogTitle>
                  <DialogDescription>
                    输入 RSS 源的 URL，系统会自动解析并订阅
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="rss-url">RSS URL</Label>
                    <Input
                      id="rss-url"
                      placeholder="https://example.com/feed.xml"
                      value={newSourceUrl}
                      onChange={(e) => setNewSourceUrl(e.target.value)}
                    />
                  </div>
                  <Button onClick={handleAddSource} className="w-full">
                    添加订阅
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* 统计信息 */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">订阅源总数</CardTitle>
                <Globe className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{sources.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">健康源</CardTitle>
                <CheckCircle2 className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {sources.filter((s) => s.status === 'healthy').length}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">异常源</CardTitle>
                <AlertCircle className="h-4 w-4 text-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {sources.filter((s) => s.status === 'error').length}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 分类标签 */}
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="cursor-pointer">
              全部 ({sources.length})
            </Badge>
            {categories.map((category) => (
              <Badge key={category} variant="secondary" className="cursor-pointer">
                {category} ({sources.filter((s) => s.category === category).length})
              </Badge>
            ))}
          </div>

          {/* RSS 源列表 */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-1">
            {filteredSources.map((source) => (
              <Card key={source.id}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="mt-1">{getStatusIcon(source.status)}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <CardTitle className="text-lg">{source.name}</CardTitle>
                          {source.isRecommended && (
                            <Star className="h-4 w-4 text-yellow-500 shrink-0" />
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground break-all">
                          {source.url}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-muted-foreground">
                          <Badge variant="outline">{source.category}</Badge>
                          <span>•</span>
                          <span>{source.updateFrequency}</span>
                          <span>•</span>
                          <span>更新于 {source.lastUpdated}</span>
                          <span>•</span>
                          <span>{source.articleCount} 篇文章</span>
                        </div>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="shrink-0">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => handleRefreshSource(source.id)}
                          disabled={refreshingSourceId === source.id}
                        >
                          {refreshingSourceId === source.id ? (
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          ) : (
                            <RefreshCw className="h-4 w-4 mr-2" />
                          )}
                          {refreshingSourceId === source.id ? '刷新中...' : '立即刷新'}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDeleteSource(source.id)}
                          className="text-red-600"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          删除订阅
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>

          {filteredSources.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">没有找到匹配的 RSS 源</p>
            </div>
          )}
        </TabsContent>

        {/* 推荐源 */}
        <TabsContent value="recommended" className="space-y-4">
          <div className="flex items-start gap-2 p-4 bg-muted/50 rounded-lg mb-6">
            <Zap className="h-5 w-5 text-yellow-500 mt-0.5 shrink-0" />
            <div className="text-sm">
              <p className="font-medium mb-1">精选 RSS 源推荐</p>
              <p className="text-muted-foreground">
                这些是经过精心挑选的优质内容源，涵盖技术、设计、创业等领域。点击"订阅"按钮即可添加到你的订阅列表。
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {recommendedSources.map((source) => {
              const isSubscribed = sources.find((s) => s.url === source.url);
              return (
                <Card key={source.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <CardTitle className="text-lg">{source.name}</CardTitle>
                          <Star className="h-4 w-4 text-yellow-500 shrink-0" />
                        </div>
                        <p className="text-sm text-muted-foreground break-all mb-2">
                          {source.url}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <Badge variant="outline">{source.category}</Badge>
                          <span>•</span>
                          <span>{source.updateFrequency}</span>
                        </div>
                      </div>
                      <Button
                        variant={isSubscribed ? 'outline' : 'default'}
                        size="sm"
                        onClick={() => handleSubscribeRecommended(source)}
                        disabled={!!isSubscribed}
                      >
                        {isSubscribed ? '已订阅' : '订阅'}
                      </Button>
                    </div>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
