import { Router } from 'express';
import { z } from 'zod';
import type { AuthService } from '../services/authService.js';
import { parse } from '../validate.js';

const email = z.string().trim().toLowerCase().pipe(z.email());
const registerSchema = z.object({
  name: z.string().trim().min(1).max(80),
  email,
  password: z.string().min(8).max(72),
});
const loginSchema = z.object({ email, password: z.string().min(1) });

export function authRoutes(auth: AuthService) {
  const router = Router();

  router.post('/register', (req, res) => {
    const { name, email, password } = parse(registerSchema, req.body);
    res.status(201).json(auth.register(name, email, password));
  });

  router.post('/login', (req, res) => {
    const { email, password } = parse(loginSchema, req.body);
    res.json(auth.login(email, password));
  });

  return router;
}
