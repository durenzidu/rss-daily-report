'use client';

import { useState, useEffect } from 'react';
import { Calendar, Filter, Bookmark, ExternalLink, Clock, Tag, Loader2, Languages } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';

interface DailyReport {
  id: string;
  date: string;
  categories: {
    name: string;
    summary: string;
    comment: string;
    articles: Article[];
  }[];
}

interface Article {
  id: string;
  title: string;
  source: string;
  publishedAt: string;
  summary: string;
  url: string;
}

export default function HomePage() {
  const [report, setReport] = useState<DailyReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isTranslating, setIsTranslating] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    loadDailyReport();
  }, []);

  const loadDailyReport = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/daily-report');
      const data = await response.json();

      if (response.ok && data.success) {
        setReport(data.data);
        if (data.data.categories.length === 0) {
          toast.info('暂无文章数据，请先刷新 RSS 源');
        }
      } else {
        toast.error(data.error || '加载日报失败');
      }
    } catch (error) {
      toast.error('网络错误，请稍后重试');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTranslateSummaries = async () => {
    setIsTranslating(true);
    try {
      const response = await fetch('/api/articles/translate-summaries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ limit: 50 }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast.success(data.message || `成功翻译 ${data.data.translated} 篇文章`);
        // 重新加载日报
        await loadDailyReport();
      } else {
        toast.error(data.error || '翻译失败');
      }
    } catch (error) {
      toast.error('网络错误，请稍后重试');
    } finally {
      setIsTranslating(false);
    }
  };

  const filteredCategories =
    selectedCategory === 'all'
      ? report?.categories || []
      : report?.categories.filter((c) => c.name === selectedCategory) || [];

  // 合并所有文章（用于"全部"视图）
  const allArticles = selectedCategory === 'all'
    ? (report?.categories.flatMap(c => c.articles.map(a => ({ ...a, categoryName: c.name }))) || [])
    : [];

  const allCategories = report?.categories.map((c) => c.name) || [];

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* 头部 */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">智能日报</h1>
          <p className="text-muted-foreground">
            AI 驱动的 RSS 内容聚合与智能分析
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={handleTranslateSummaries}
            variant="outline"
            size="sm"
            disabled={isTranslating || isLoading}
          >
            <Languages className={`h-4 w-4 mr-2 ${isTranslating ? 'animate-pulse' : ''}`} />
            {isTranslating ? '翻译中...' : '翻译摘要'}
          </Button>
          <Button onClick={loadDailyReport} variant="outline" size="sm" disabled={isTranslating}>
            <Loader2 className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            刷新
          </Button>
        </div>
      </div>

      {/* 日期显示 */}
      <div className="mb-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          <span>{report?.date || new Date().toISOString().split('T')[0]}</span>
        </div>
      </div>

      {/* 分类标签 */}
      <Tabs defaultValue="all" className="mb-6">
        <TabsList className="w-full md:w-auto inline-flex overflow-x-auto">
          <TabsTrigger
            value="all"
            onClick={() => setSelectedCategory('all')}
          >
            全部
          </TabsTrigger>
          {allCategories.map((category) => (
            <TabsTrigger
              key={category}
              value={category}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* 日报内容 */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">加载中...</p>
          </div>
        </div>
      ) : !report || report.categories.length === 0 ? (
        <div className="flex items-center justify-center py-12">
          <Card className="max-w-md w-full">
            <CardContent className="pt-6 text-center">
              <Bookmark className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">暂无文章</h3>
              <p className="text-muted-foreground mb-4">
                请先到 RSS 源管理页面刷新 RSS 源以获取最新文章
              </p>
              <Button onClick={() => window.location.href = '/sources'}>
                前往 RSS 源管理
              </Button>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="space-y-6">
          {/* "全部"视图：直接显示所有文章列表 */}
          {selectedCategory === 'all' ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-1">
              {allArticles.map((article) => (
                <Card key={article.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="pt-6">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold line-clamp-2 flex-1">
                          {article.title}
                        </h3>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="shrink-0"
                        >
                          <Bookmark className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <ExternalLink className="h-3 w-3" />
                          {article.source}
                        </span>
                        <Badge variant="outline">{article.categoryName}</Badge>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {article.publishedAt}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {article.summary}
                      </p>
                      <a
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center text-sm font-medium text-primary hover:underline"
                      >
                        阅读原文 →
                      </a>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            /* 分类视图：按分类分组显示 */
            filteredCategories.map((category) => (
              <Card key={category.name}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <CardTitle className="text-2xl mb-2">{category.name}</CardTitle>
                      <CardDescription>{category.summary}</CardDescription>
                    </div>
                    <Badge variant="secondary" className="hidden sm:flex">
                      <Tag className="h-3 w-3 mr-1" />
                      {category.name}
                    </Badge>
                  </div>
                  {category.comment && (
                    <div className="mt-4 p-4 bg-muted/50 rounded-lg">
                      <p className="text-sm font-medium mb-1 flex items-center gap-2">
                        <Filter className="h-4 w-4" />
                        AI 评论分析
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {category.comment}
                      </p>
                    </div>
                  )}
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-1">
                    {category.articles.map((article) => (
                      <Card key={article.id} className="hover:shadow-md transition-shadow">
                        <CardContent className="pt-6">
                          <div className="space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="font-semibold line-clamp-2 flex-1">
                                {article.title}
                              </h3>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="shrink-0"
                              >
                                <Bookmark className="h-4 w-4" />
                              </Button>
                            </div>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <ExternalLink className="h-3 w-3" />
                                {article.source}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {article.publishedAt}
                              </span>
                            </div>
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {article.summary}
                            </p>
                            <a
                              href={article.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center text-sm font-medium text-primary hover:underline"
                            >
                              阅读原文 →
                            </a>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {!isLoading && report && filteredCategories.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">该分类下暂无内容</p>
        </div>
      )}
    </div>
  );
}
