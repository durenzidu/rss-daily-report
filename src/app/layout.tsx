import type { Metadata } from 'next';
import { Inspector } from 'react-dev-inspector';
import './globals.css';
import { Navigation } from '@/components/navigation';
import { AuthProvider } from '@/lib/auth-context';
import { Toaster } from '@/components/ui/sonner';

export const metadata: Metadata = {
  title: {
    default: 'RSS 智能日报系统',
    template: '%s | RSS 智能日报',
  },
  description:
    '基于 AI 的 RSS 智能日报系统，自动抓取、智能摘要、分类聚合，让信息获取更高效。',
  keywords: [
    'RSS',
    '智能日报',
    'AI 摘要',
    '信息聚合',
    '知识库',
    'RSS 源管理',
  ],
  authors: [{ name: 'RSS 智能日报系统' }],
  openGraph: {
    title: 'RSS 智能日报系统 - AI 驱动的信息聚合平台',
    description:
      '通过 AI 智能分析和聚合 RSS 内容，生成每日深度日报，提升信息获取效率。',
    type: 'website',
    locale: 'zh_CN',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isDev = process.env.NODE_ENV === 'development';

  return (
    <html lang="zh-CN">
      <body className={`antialiased`}>
        {isDev && <Inspector />}
        <AuthProvider>
          <Navigation />
          <main className="min-h-[calc(100vh-4rem)] md:min-h-[calc(100vh-4rem)] pb-16 md:pb-0">
            {children}
          </main>
        </AuthProvider>
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
