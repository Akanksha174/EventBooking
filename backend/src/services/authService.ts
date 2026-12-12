import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppError } from '../errors.js';
import type { User, UserRepository } from '../repositories/userRepository.js';

/** Registration and login rules. */
export class AuthService {
  constructor(private readonly users: UserRepository, private readonly jwtSecret: string) {}

  register(name: string, email: string, password: string) {
    if (this.users.findByEmail(email)) throw new AppError(409, 'This email is already registered');
    return this.session(this.users.create(name, email, bcrypt.hashSync(password, 10)));
  }

  login(email: string, password: string) {
    const user = this.users.findByEmail(email);
    // Same message for both cases, so nobody can discover which emails exist.
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      throw new AppError(401, 'Invalid email or password');
    }
    return this.session(user);
  }

  /** Builds the response: a signed token plus the safe user fields. */
  private session({ id, name, email, role }: User) {
    const token = jwt.sign({ sub: String(id), role }, this.jwtSecret, { expiresIn: '8h' });
    return { token, user: { id, name, email, role } };
  }
}
