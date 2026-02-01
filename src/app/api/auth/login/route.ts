import { NextResponse } from 'next/server';
import { authManager } from '@/storage/database/authManager';

/**
 * 用户登录
 * POST /api/auth/login
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    // 验证必填字段
    if (!email || !password) {
      return NextResponse.json(
        { error: '邮箱和密码不能为空' },
        { status: 400 }
      );
    }

    // 调用登录服务
    const result = await authManager.login(email, password);

    return NextResponse.json({
      success: true,
      data: result,
      message: '登录成功',
    });
  } catch (error) {
    console.error('Login error:', error);

    const errorMessage = error instanceof Error ? error.message : '登录失败';

    if (errorMessage.includes('错误') || errorMessage.includes('禁用')) {
      return NextResponse.json(
        { error: errorMessage },
        { status: 401 }
      );
    }

    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
