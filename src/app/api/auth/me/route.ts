import { NextResponse } from 'next/server';
import { authManager } from '@/storage/database/authManager';

/**
 * 获取当前用户信息
 * GET /api/auth/me
 */
export async function GET(request: Request) {
  try {
    const user = await authManager.getCurrentUserFromRequest(request);

    if (!user) {
      return NextResponse.json(
        { error: '未登录或 token 已过期' },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error('Get current user error:', error);
    return NextResponse.json(
      { error: '获取用户信息失败' },
      { status: 500 }
    );
  }
}
