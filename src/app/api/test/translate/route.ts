import { NextResponse } from 'next/server';
import { LLMClient, Config } from 'coze-coding-dev-sdk';

/**
 * 测试摘要翻译 API
 * POST /api/test/translate
 */
export async function POST(request: Request) {
  try {
    const { text } = await request.json();

    if (!text) {
      return NextResponse.json({ error: '缺少 text 参数' }, { status: 400 });
    }

    const llmConfig = new Config();
    const llmClient = new LLMClient(llmConfig);

    const messages = [
      {
        role: 'system' as const,
        content: '你是一个专业的翻译。将英文摘要翻译成简洁的中文摘要，保持原意，不要添加额外内容。控制在 200 字以内。',
      },
      {
        role: 'user' as const,
        content: `请翻译以下英文摘要：\n\n${text.substring(0, 1000)}`,
      },
    ];

    const response = await llmClient.invoke(messages, {
      model: 'doubao-seed-1-6-flash-250615',
      temperature: 0.3,
    });

    return NextResponse.json({
      success: true,
      data: {
        original: text,
        translated: response.content.trim(),
      },
    });
  } catch (error) {
    console.error('Translation test error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : '翻译失败' },
      { status: 500 }
    );
  }
}
