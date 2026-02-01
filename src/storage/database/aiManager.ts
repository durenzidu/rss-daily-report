import { LLMClient, Config } from 'coze-coding-dev-sdk';

const config = new Config();
const client = new LLMClient(config);

/**
 * AI 服务 Manager
 * 负责调用大语言模型生成日报摘要和评论
 */
export class AIManager {
  /**
   * 生成分类的中文摘要
   */
  async generateCategorySummary(
    category: string,
    articles: Array<{ title: string; summary: string; source: string }>
  ): Promise<string> {
    const articlesText = articles
      .map(
        (article, index) =>
          `${index + 1}. ${article.title}\n   来源: ${article.source}\n   摘要: ${article.summary}`
      )
      .join('\n\n');

    const messages = [
      {
        role: 'system' as const,
        content:
          '你是一个专业的信息分析师。请阅读以下英文文章列表（同一分类），用中文生成一份综合摘要。要求：1. 提炼核心观点和关键信息 2. 按主题归纳，结构清晰 3. 控制在 300-500 字 4. 语言简洁客观，避免主观评论',
      },
      {
        role: 'user' as const,
        content: `分类：${category}\n\n文章列表：\n${articlesText}\n\n请生成中文摘要：`,
      },
    ];

    try {
      const response = await client.invoke(messages, {
        model: 'doubao-seed-1-8-251228',
        temperature: 0.7,
      });
      return response.content;
    } catch (error) {
      console.error('生成摘要失败:', error);
      throw new Error('AI 摘要生成失败');
    }
  }

  /**
   * 生成分类的中文评论
   */
  async generateCategoryComment(summary: string, category: string): Promise<string> {
    const messages = [
      {
        role: 'system' as const,
        content:
          '你是一个客观中立的行业分析师。基于以下摘要，生成一段简短的评论分析。要求：1. 分析当日该分类内容的整体趋势 2. 提及值得关注的亮点或变化 3. 控制在 150-200 字 4. 完全客观中立，不带个人观点',
      },
      {
        role: 'user' as const,
        content: `分类：${category}\n\n摘要内容：\n${summary}\n\n请生成中文评论：`,
      },
    ];

    try {
      const response = await client.invoke(messages, {
        model: 'doubao-seed-1-8-251228',
        temperature: 0.6,
      });
      return response.content;
    } catch (error) {
      console.error('生成评论失败:', error);
      throw new Error('AI 评论生成失败');
    }
  }

  /**
   * 流式生成摘要（用于实时显示）
   */
  async *generateCategorySummaryStream(
    category: string,
    articles: Array<{ title: string; summary: string; source: string }>
  ): AsyncGenerator<string> {
    const articlesText = articles
      .map(
        (article, index) =>
          `${index + 1}. ${article.title}\n   来源: ${article.source}\n   摘要: ${article.summary}`
      )
      .join('\n\n');

    const messages = [
      {
        role: 'system' as const,
        content:
          '你是一个专业的信息分析师。请阅读以下英文文章列表（同一分类），用中文生成一份综合摘要。要求：1. 提炼核心观点和关键信息 2. 按主题归纳，结构清晰 3. 控制在 300-500 字 4. 语言简洁客观，避免主观评论',
      },
      {
        role: 'user' as const,
        content: `分类：${category}\n\n文章列表：\n${articlesText}\n\n请生成中文摘要：`,
      },
    ];

    try {
      const stream = client.stream(messages, {
        model: 'doubao-seed-1-8-251228',
        temperature: 0.7,
      });

      for await (const chunk of stream) {
        if (chunk.content) {
          yield chunk.content.toString();
        }
      }
    } catch (error) {
      console.error('流式生成摘要失败:', error);
      throw new Error('AI 流式摘要生成失败');
    }
  }

  /**
   * 批量生成日报（包含多个分类）
   */
  async generateDailyReport(
    categorizedArticles: Record<
      string,
      Array<{ title: string; summary: string; source: string }>
    >
  ): Promise<
    Record<string, { summary: string; comment: string; articles: typeof categorizedArticles[string] }>
  > {
    const result: Record<
      string,
      { summary: string; comment: string; articles: typeof categorizedArticles[string] }
    > = {};

    for (const [category, articles] of Object.entries(categorizedArticles)) {
      try {
        const summary = await this.generateCategorySummary(category, articles);
        const comment = await this.generateCategoryComment(summary, category);

        result[category] = {
          summary,
          comment,
          articles,
        };
      } catch (error) {
        console.error(`生成 ${category} 分类日报失败:`, error);
        result[category] = {
          summary: `自动生成摘要失败，共 ${articles.length} 篇文章。`,
          comment: '',
          articles,
        };
      }
    }

    return result;
  }
}

export const aiManager = new AIManager();
