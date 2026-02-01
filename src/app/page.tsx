'use client';

import { useState } from 'react';
import { Calendar, Filter, Bookmark, ExternalLink, Clock, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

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

// 模拟数据
const mockDailyReports: DailyReport[] = [
  {
    id: '1',
    date: '2026-02-01',
    categories: [
      {
        name: '技术',
        summary: '今日技术类文章聚焦于 AI 和云计算领域。OpenAI 发布了新的 GPT 模型，性能提升显著。AWS 推出了新的机器学习服务，降低了企业使用门槛。此外，多个开源项目发布了重要更新，包括 React 19 的新特性预览和 Vue 4 的路线图。',
        comment: 'AI 和云计算持续成为技术热点，企业对 AI 能力的需求日益增长。开源生态保持活跃，前端框架迭代加速。',
        articles: [
          {
            id: '1',
            title: 'OpenAI Announces GPT-5 with Enhanced Reasoning',
            source: 'TechCrunch',
            publishedAt: '2026-02-01 08:00',
            summary: 'OpenAI 发布 GPT-5，推理能力提升 50%，支持多模态输入，API 价格降低 40%。',
            url: 'https://techcrunch.com/2026/01/31/openai-gpt5/',
          },
          {
            id: '2',
            title: 'AWS Launches New Machine Learning Platform',
            source: 'AWS Blog',
            publishedAt: '2026-02-01 09:30',
            summary: 'AWS 推出 Amazon ML Studio，简化机器学习模型的开发和部署流程。',
            url: 'https://aws.amazon.com/blogs/machine-learning/',
          },
        ],
      },
      {
        name: '设计',
        summary: '设计领域关注用户体验和 AI 辅助设计工具。Figma 发布了 AI 自动布局功能，Adobe 更新了 Photoshop 的生成式填充。UI/UX 趋势报告显示，3D 元素和微动画在 2026 年将继续流行。',
        comment: 'AI 正在重塑设计工作流，设计师需要掌握新工具。用户体验仍然是设计的核心。',
        articles: [
          {
            id: '3',
            title: 'Figma Introduces AI-Powered Auto Layout',
            source: 'Figma Blog',
            publishedAt: '2026-02-01 10:15',
            summary: 'Figma 发布 AI 自动布局功能，可根据内容智能调整组件布局，提升设计效率。',
            url: 'https://www.figma.com/blog/ai-powered-auto-layout/',
          },
        ],
      },
    ],
  },
  {
    id: '2',
    date: '2026-01-31',
    categories: [
      {
        name: '创业',
        summary: '创投市场持续活跃，AI 初创公司融资表现亮眼。OpenAI 竞对 Anthropic 获得 20 亿美元融资，估值达 400 亿美元。SaaS 领域出现新的趋势，AI 原生应用开始取代传统软件。',
        comment: 'AI 创业热潮仍在继续，投资者更加关注可商业化的 AI 应用。SaaS 市场正在经历 AI 驱动的变革。',
        articles: [
          {
            id: '4',
            title: 'Anthropic Raises $2 Billion at $40B Valuation',
            source: 'VentureBeat',
            publishedAt: '2026-01-31 14:00',
            summary: 'AI 安全公司 Anthropic 获得 Google 领投的 20 亿美元融资，用于扩展 Claude 模型。',
            url: 'https://venturebeat.com/ai/anthropic-raises-2-billion/',
          },
        ],
      },
    ],
  },
];

export default function HomePage() {
  const [selectedDate, setSelectedDate] = useState(mockDailyReports[0].date);
  const [selectedCategory, setSelectedCategory] = useState('all');

  const currentReport = mockDailyReports.find((r) => r.date === selectedDate);

  const filteredCategories =
    selectedCategory === 'all'
      ? currentReport?.categories || []
      : currentReport?.categories.filter((c) => c.name === selectedCategory) || [];

  const allCategories = Array.from(
    new Set(mockDailyReports.flatMap((r) => r.categories.map((c) => c.name)))
  );

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* 头部 */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">智能日报</h1>
        <p className="text-muted-foreground">
          AI 驱动的 RSS 内容聚合与智能分析
        </p>
      </div>

      {/* 日期选择器 */}
      <div className="mb-6">
        <div className="flex items-center gap-4 overflow-x-auto pb-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>选择日期</span>
          </div>
          <div className="flex gap-2">
            {mockDailyReports.map((report) => (
              <Button
                key={report.id}
                variant={selectedDate === report.date ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedDate(report.date)}
              >
                {report.date}
              </Button>
            ))}
          </div>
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
      <div className="space-y-6">
        {filteredCategories.map((category) => (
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
        ))}
      </div>

      {filteredCategories.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">该分类下暂无内容</p>
        </div>
      )}
    </div>
  );
}
