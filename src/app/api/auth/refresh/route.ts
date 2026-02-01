import { NextResponse } from 'next/server';
import { authManager } from '@/storage/database/authManager';
import { getDb } from 'coze-coding-dev-sdk';
import { eq } from 'drizzle-orm';
import { users } from '@/storage/database/shared/schema';

/**
 * 刷新 JWT Token
 * POST /api/auth/refresh
 */
export async function POST(request: Request) {
  try {
    // 从请求中提取当前 token
    const user = await authManager.getCurrentUserFromRequest(request);

    if (!user) {
      return NextResponse.json(
        { error: '未登录或 token 已过期' },
        { status: 401 }
      );
    }

    // 生成新的 token
    const newToken = authManager['generateToken'](user.id);

    return NextResponse.json({
      success: true,
      data: {
        token: newToken,
        user,
      },
      message: 'Token 刷新成功',
    });
  } catch (error) {
    console.error('Token refresh error:', error);
    return NextResponse.json(
      { error: 'Token 刷新失败' },
      { status: 500 }
    );
  }
}
