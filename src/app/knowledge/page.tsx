'use client';

import { useState } from 'react';
import {
  Search,
  Bookmark,
  Tag,
  FileText,
  Calendar,
  MoreVertical,
  Trash2,
  Edit,
  Filter,
  LayoutGrid,
  List,
  Star,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface KnowledgeItem {
  id: string;
  title: string;
  summary: string;
  tags: string[];
  source: string;
  savedAt: string;
  isFavorite: boolean;
  note?: string;
}

// 模拟数据
const mockKnowledgeItems: KnowledgeItem[] = [
  {
    id: '1',
    title: 'OpenAI Announces GPT-5 with Enhanced Reasoning',
    summary: 'OpenAI 发布 GPT-5，推理能力提升 50%，支持多模态输入，API 价格降低 40%。这一更新将对 AI 应用开发产生深远影响。',
    tags: ['AI', 'GPT', '科技'],
    source: 'TechCrunch',
    savedAt: '2026-02-01',
    isFavorite: true,
    note: '重点关注的 AI 发展趋势，可能会改变现有产品架构',
  },
  {
    id: '2',
    title: 'AWS Launches New Machine Learning Platform',
    summary: 'AWS 推出 Amazon ML Studio，简化机器学习模型的开发和部署流程。平台支持拖拽式建模和自动调参。',
    tags: ['云计算', 'ML', 'AWS'],
    source: 'AWS Blog',
    savedAt: '2026-02-01',
    isFavorite: false,
  },
  {
    id: '3',
    title: 'Figma Introduces AI-Powered Auto Layout',
    summary: 'Figma 发布 AI 自动布局功能，可根据内容智能调整组件布局，提升设计效率。',
    tags: ['设计', 'Figma', 'AI'],
    source: 'Figma Blog',
    savedAt: '2026-01-31',
    isFavorite: true,
    note: '可以考虑在团队设计中使用',
  },
  {
    id: '4',
    title: 'Anthropic Raises $2 Billion at $40B Valuation',
    summary: 'AI 安全公司 Anthropic 获得 Google 领投的 20 亿美元融资，用于扩展 Claude 模型。',
    tags: ['创业', '融资', 'AI'],
    source: 'VentureBeat',
    savedAt: '2026-01-31',
    isFavorite: false,
  },
];

const allTags = Array.from(new Set(mockKnowledgeItems.flatMap((item) => item.tags)));

export default function KnowledgePage() {
  const [items, setItems] = useState<KnowledgeItem[]>(mockKnowledgeItems);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('all');
  const [sortBy, setSortBy] = useState('date-desc');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteContent, setNoteContent] = useState('');

  const filteredItems = items
    .filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.note && item.note.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesTag = selectedTag === 'all' || item.tags.includes(selectedTag);

      return matchesSearch && matchesTag;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'date-desc':
          return new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime();
        case 'date-asc':
          return new Date(a.savedAt).getTime() - new Date(b.savedAt).getTime();
        case 'favorite':
          return Number(b.isFavorite) - Number(a.isFavorite);
        default:
          return 0;
      }
    });

  const handleToggleFavorite = (id: string) => {
    setItems(
      items.map((item) =>
        item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
      )
    );
  };

  const handleDeleteItem = (id: string) => {
    setItems(items.filter((item) => item.id !== id));
  };

  const handleEditNote = (id: string, currentNote: string = '') => {
    setEditingNoteId(id);
    setNoteContent(currentNote);
  };

  const handleSaveNote = () => {
    if (editingNoteId) {
      setItems(
        items.map((item) =>
          item.id === editingNoteId ? { ...item, note: noteContent } : item
        )
      );
      setEditingNoteId(null);
      setNoteContent('');
    }
  };

  const handleCancelEdit = () => {
    setEditingNoteId(null);
    setNoteContent('');
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* 头部 */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">知识库</h1>
        <p className="text-muted-foreground">
          收藏、整理和管理你有价值的文章与笔记
        </p>
      </div>

      {/* 工具栏 */}
      <div className="mb-6 space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="搜索知识库..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex items-center gap-2">
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="排序" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date-desc">最新优先</SelectItem>
                <SelectItem value="date-asc">最早优先</SelectItem>
                <SelectItem value="favorite">收藏优先</SelectItem>
              </SelectContent>
            </Select>
            <div className="border-l pl-2">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                size="icon"
                onClick={() => setViewMode('grid')}
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="icon"
                onClick={() => setViewMode('list')}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* 标签筛选 */}
        <div className="flex flex-wrap items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Badge
            variant={selectedTag === 'all' ? 'default' : 'outline'}
            className="cursor-pointer"
            onClick={() => setSelectedTag('all')}
          >
            全部
          </Badge>
          {allTags.map((tag) => (
            <Badge
              key={tag}
              variant={selectedTag === tag ? 'default' : 'secondary'}
              className="cursor-pointer"
              onClick={() => setSelectedTag(tag)}
            >
              <Tag className="h-3 w-3 mr-1" />
              {tag}
            </Badge>
          ))}
        </div>
      </div>

      {/* 统计信息 */}
      <div className="mb-6 p-4 bg-muted/50 rounded-lg">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            共 {items.length} 篇收藏，显示 {filteredItems.length} 篇
          </span>
          <div className="flex items-center gap-4 text-sm">
            <span className="flex items-center gap-1">
              <Star className="h-4 w-4 text-yellow-500" />
              {items.filter((i) => i.isFavorite).length} 个收藏
            </span>
            <span className="flex items-center gap-1">
              <FileText className="h-4 w-4" />
              {items.filter((i) => i.note).length} 个笔记
            </span>
          </div>
        </div>
      </div>

      {/* 知识库内容 */}
      {viewMode === 'grid' ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <Card key={item.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <CardTitle className="text-base line-clamp-2 flex-1">
                    {item.title}
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="shrink-0 h-8 w-8"
                    onClick={() => handleToggleFavorite(item.id)}
                  >
                    <Star
                      className={`h-4 w-4 ${
                        item.isFavorite ? 'fill-yellow-500 text-yellow-500' : ''
                      }`}
                    />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-1 mb-2">
                  {item.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
                <CardDescription className="flex items-center gap-2 text-xs">
                  <span>{item.source}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {item.savedAt}
                  </span>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground line-clamp-3 mb-3">
                  {item.summary}
                </p>
                {item.note && (
                  <div className="p-2 bg-muted/50 rounded text-xs text-muted-foreground border-l-2 border-primary">
                    {item.note}
                  </div>
                )}
                <div className="flex items-center justify-between mt-3 pt-3 border-t">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2"
                    onClick={() => handleEditNote(item.id, item.note)}
                  >
                    <Edit className="h-3 w-3 mr-1" />
                    编辑笔记
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>
                        <Edit className="h-4 w-4 mr-2" />
                        编辑
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-red-600"
                        onClick={() => handleDeleteItem(item.id)}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        删除
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredItems.map((item) => (
            <Card key={item.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <CardTitle className="text-lg">{item.title}</CardTitle>
                      {item.isFavorite && (
                        <Star className="h-4 w-4 text-yellow-500 fill-yellow-500 shrink-0" />
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground mb-2">
                      <Badge variant="outline">{item.source}</Badge>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {item.savedAt}
                      </span>
                      <span>•</span>
                      <div className="flex gap-1">
                        {item.tags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{item.summary}</p>
                    {item.note && (
                      <div className="mt-3 p-3 bg-muted/50 rounded text-sm border-l-2 border-primary">
                        <p className="font-medium mb-1">笔记</p>
                        {item.note}
                      </div>
                    )}
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="shrink-0">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => handleToggleFavorite(item.id)}
                      >
                        <Star className="h-4 w-4 mr-2" />
                        {item.isFavorite ? '取消收藏' : '收藏'}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleEditNote(item.id, item.note)}
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        编辑笔记
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-red-600"
                        onClick={() => handleDeleteItem(item.id)}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        删除
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
      )}

      {filteredItems.length === 0 && (
        <div className="text-center py-12">
          <Bookmark className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">没有找到匹配的内容</p>
        </div>
      )}

      {/* 编辑笔记对话框 */}
      <Dialog open={editingNoteId !== null} onOpenChange={handleCancelEdit}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>编辑笔记</DialogTitle>
            <DialogDescription>
              为这篇文章添加或修改您的笔记
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="note">笔记内容</Label>
              <Textarea
                id="note"
                placeholder="输入您的笔记..."
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                rows={6}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleCancelEdit}>
              取消
            </Button>
            <Button onClick={handleSaveNote}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
