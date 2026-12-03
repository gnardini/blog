import type { User } from '../../types/user';
import { getDatabase } from '../db/db';

export const UserService = {
  async createUser(email: string): Promise<User> {
    const db = await getDatabase();
    const [newUser] = await db<User>('users')
      .insert({ email })
      .onConflict('email')
      .ignore()
      .returning(['id', 'email']);
    return (
      newUser ??
      (await db<User>('users')
        .where({ email })
        .first()
        .then((user) => {
          if (!user) throw new Error('Subscription could not be loaded');
          return user;
        }))
    );
  },
};
