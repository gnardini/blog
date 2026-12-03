import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../../config';
import type { User } from '../../types/user';
import { getDatabase } from '../db/db';

export const AuthService = {
  createUserAuthToken(userId: string) {
    return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '99999d' });
  },

  async verifyAuthToken(authToken: string): Promise<User | null> {
    const payload = jwt.verify(authToken, JWT_SECRET);
    if (typeof payload === 'string' || typeof payload.userId !== 'string') {
      throw new Error('Invalid token');
    }
    const db = await getDatabase();
    return (await db<User>('users').where({ id: payload.userId }).first()) ?? null;
  },
};
