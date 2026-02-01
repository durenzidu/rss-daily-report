import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDb } from 'coze-coding-dev-sdk';
import { eq } from 'drizzle-orm';
import { users, insertUserSchema } from './shared/schema';
import type { InsertUser, User } from './shared/schema';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRES_IN = '7d'; // 7天过期

/**
 * 用户认证管理器
 */
export class AuthManager {
  /**
   * 用户注册
   */
  async register(data: {
    email: string;
    name: string;
    password: string;
  }): Promise<{ user: Omit<User, 'password'>; token: string }> {
    const db = await getDb();

    // 验证输入
    const validated = insertUserSchema.parse(data);

    // 确保密码存在
    if (!validated.password) {
      throw new Error('密码不能为空');
    }

    // 检查邮箱是否已存在
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.email, validated.email))
      .limit(1);

    if (existing.length > 0) {
      throw new Error('该邮箱已被注册');
    }

    // 加密密码
    const hashedPassword = await bcrypt.hash(validated.password, 10);

    // 创建用户
    const insertedUsers = await db
      .insert(users)
      .values({
        email: validated.email,
        name: validated.name,
        password: hashedPassword,
      })
      .returning();

    if (!insertedUsers || insertedUsers.length === 0) {
      throw new Error('用户创建失败');
    }

    const user = insertedUsers[0];

    // 生成 JWT token
    const token = this.generateToken(user.id);

    // 返回用户信息（不包含密码）
    const { password: _, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      token,
    };
  }

  /**
   * 用户登录
   */
  async login(email: string, password: string): Promise<{ user: Omit<User, 'password'>; token: string }> {
    const db = await getDb();

    // 查找用户
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

    if (!user) {
      throw new Error('邮箱或密码错误');
    }

    // 验证密码
    if (!user.password) {
      throw new Error('该账户无法使用密码登录');
    }

    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      throw new Error('邮箱或密码错误');
    }

    // 检查账户状态
    if (!user.isActive) {
      throw new Error('该账户已被禁用');
    }

    // 更新最后登录时间
    await db
      .update(users)
      .set({ updatedAt: new Date() })
      .where(eq(users.id, user.id));

    // 生成 JWT token
    const token = this.generateToken(user.id);

    // 返回用户信息（不包含密码）
    const { password: _, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      token,
    };
  }

  /**
   * 验证 JWT token
   */
  verifyToken(token: string): { userId: string } {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
      return { userId: decoded.userId };
    } catch (error) {
      throw new Error('无效的 token 或 token 已过期');
    }
  }

  /**
   * 获取当前用户信息
   */
  async getCurrentUser(userId: string): Promise<Omit<User, 'password'> | null> {
    const db = await getDb();

    const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);

    if (!user) {
      return null;
    }

    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  /**
   * 修改密码
   */
  async changePassword(
    userId: string,
    oldPassword: string,
    newPassword: string
  ): Promise<void> {
    const db = await getDb();

    const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);

    if (!user || !user.password) {
      throw new Error('用户不存在');
    }

    // 验证旧密码
    const isValidOldPassword = await bcrypt.compare(oldPassword, user.password);

    if (!isValidOldPassword) {
      throw new Error('旧密码错误');
    }

    // 加密新密码
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    // 更新密码
    await db
      .update(users)
      .set({
        password: hashedNewPassword,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
  }

  /**
   * 生成 JWT token
   */
  private generateToken(userId: string): string {
    return jwt.sign({ userId }, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    });
  }

  /**
   * 从请求中提取 token
   */
  extractTokenFromRequest(request: Request): string | null {
    const authHeader = request.headers.get('authorization');

    if (!authHeader) {
      return null;
    }

    // Bearer token 格式
    const parts = authHeader.split(' ');

    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return null;
    }

    return parts[1];
  }

  /**
   * 从请求中获取当前用户
   */
  async getCurrentUserFromRequest(request: Request): Promise<Omit<User, 'password'> | null> {
    const token = this.extractTokenFromRequest(request);

    if (!token) {
      return null;
    }

    try {
      const { userId } = this.verifyToken(token);
      return await this.getCurrentUser(userId);
    } catch (error) {
      return null;
    }
  }
}

export const authManager = new AuthManager();
