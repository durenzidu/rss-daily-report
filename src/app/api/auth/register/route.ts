import { NextResponse } from 'next/server';
import { authManager } from '@/storage/database/authManager';

/**
 * 用户注册
 * POST /api/auth/register
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, name, password } = body;

    // 验证必填字段
    if (!email || !name || !password) {
      return NextResponse.json(
        { error: '邮箱、用户名和密码不能为空' },
        { status: 400 }
      );
    }

    // 验证密码长度
    if (password.length < 6) {
      return NextResponse.json(
        { error: '密码长度至少为 6 位' },
        { status: 400 }
      );
    }

    // 调用注册服务
    const result = await authManager.register({ email, name, password });

    return NextResponse.json({
      success: true,
      data: result,
      message: '注册成功',
    });
  } catch (error) {
    console.error('Registration error:', error);

    const errorMessage = error instanceof Error ? error.message : '注册失败';

    if (errorMessage.includes('已被注册')) {
      return NextResponse.json(
        { error: errorMessage },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
