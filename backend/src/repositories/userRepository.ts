import type { Db } from '../db.js';

export interface User {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: 'user' | 'admin';
}

/** The only place that contains SQL for users. */
export class UserRepository {
  constructor(private readonly db: Db) {}

  findByEmail(email: string): User | undefined {
    return this.db.prepare('SELECT * FROM users WHERE email = ?').get(email) as User | undefined;
  }

  create(name: string, email: string, passwordHash: string, role: User['role'] = 'user'): User {
    this.db
      .prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
      .run(name, email, passwordHash, role);
    return this.findByEmail(email)!;
  }
}
