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
        name: '模型',
        summary: '今日模型类新闻聚焦于大语言模型的性能提升和多模态能力扩展。OpenAI 发布了 GPT-5，推理能力提升 50%，支持图像和视频输入。DeepSeek 推出了 R2 推理模型，在数学和逻辑任务上表现优异。Google 的 Gemini 2.0 增强了代码生成能力，支持更多编程语言。',
        comment: '模型竞争进入白热化阶段，推理能力和多模态成为关键差异化点。各厂商在开源和商业化之间寻求平衡。',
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
            title: 'DeepSeek R2: A New Reasoning Model',
            source: 'DeepSeek Blog',
            publishedAt: '2026-02-01 09:30',
            summary: 'DeepSeek 发布 R2 推理模型，在数学、编程和逻辑推理任务上超越了 GPT-4。',
            url: 'https://www.deepseek.com/blog/r2',
          },
        ],
      },
      {
        name: '硬件',
        summary: '硬件领域围绕 AI 芯片和算力基础设施展开。NVIDIA 发布了 H200 GPU，显存带宽提升 60%。AMD 推出 MI400 加速卡，瞄准大模型训练市场。初创公司 Groq 推出了 LPU（语言处理单元），推理速度提升 10 倍。',
        comment: 'AI 硬件竞争激烈，专用芯片和算力优化成为焦点。推理加速和能效比是关键指标。',
        articles: [
          {
            id: '3',
            title: 'NVIDIA H200: 60% Higher Memory Bandwidth',
            source: 'NVIDIA Blog',
            publishedAt: '2026-02-01 10:15',
            summary: 'NVIDIA 发布 H200 GPU，采用 HBM3e 显存，带宽达到 4.8 TB/s，适合大模型训练和推理。',
            url: 'https://blogs.nvidia.com/blog/h200',
          },
          {
            id: '4',
            title: 'Groq LPU: 10x Faster Inference',
            source: 'TechCrunch',
            publishedAt: '2026-02-01 11:00',
            summary: 'Groq 推出 LPU 芯片，推理延迟降低至个位数毫秒，为实时 AI 应用提供支持。',
            url: 'https://techcrunch.com/2026/02/01/groq-lpu',
          },
        ],
      },
      {
        name: '产品',
        summary: 'AI 产品领域出现多款创新应用。Adobe 发布了 Firefly 3，支持视频生成和编辑。Notion AI 推出了协作写作功能，支持多人实时 AI 辅助。Perplexity 发布了 Pro 版，提供深度研究和知识库整合能力。',
        comment: 'AI 产品从工具向助手演进，协作和深度整合成为新趋势。视频生成和知识库是热门赛道。',
        articles: [
          {
            id: '5',
            title: 'Adobe Firefly 3: Video Generation',
            source: 'Adobe Blog',
            publishedAt: '2026-02-01 12:30',
            summary: 'Adobe Firefly 3 支持文本生成视频、视频编辑和风格迁移，集成到 Creative Cloud。',
            url: 'https://www.adobe.com/blog/firefly-3',
          },
          {
            id: '6',
            title: 'Notion AI Collaborative Writing',
            source: 'Notion Blog',
            publishedAt: '2026-02-01 13:00',
            summary: 'Notion AI 新增协作写作功能，支持多人实时 AI 辅助创作，保持风格一致性。',
            url: 'https://www.notion.so/blog/ai-collaborative',
          },
        ],
      },
      {
        name: '大厂',
        summary: '科技大厂在 AI 领域动作频频。Google 在 I/O 大会上宣布 Gemini 2.0 全面开放，将集成到搜索、Gmail 和 Workspace。Microsoft 推出 Copilot Pro，面向企业用户提供定制化 AI 助手。Meta 开源了 Llama 3.5，参数规模达 400B。',
        comment: '大厂通过开源和商业化双轨策略布局 AI，生态整合和平台化成为核心竞争力。',
        articles: [
          {
            id: '7',
            title: 'Google I/O 2026: Gemini 2.0 Everywhere',
            source: 'Google Blog',
            publishedAt: '2026-02-01 14:00',
            summary: 'Google 在 I/O 大会上宣布 Gemini 2.0 将集成到所有产品，包括搜索、Gmail 和 Workspace。',
            url: 'https://blog.google/products/ai/gemini-2-io',
          },
          {
            id: '8',
            title: 'Microsoft Copilot Pro for Enterprise',
            source: 'Microsoft Blog',
            publishedAt: '2026-02-01 14:30',
            summary: 'Microsoft 推出 Copilot Pro 企业版，支持定制模型和数据安全，价格 $30/用户/月。',
            url: 'https://blogs.microsoft.com/blog/copilot-pro',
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
