// Creates backend/.env with a random secret, unless it already exists.
import { randomBytes } from 'node:crypto';
import { existsSync, writeFileSync } from 'node:fs';

if (existsSync('.env')) {
  console.log('.env already exists, leaving it unchanged');
} else {
  writeFileSync('.env', [
    'PORT=3000',
    'DATABASE_PATH=data.db',
    `JWT_SECRET=${randomBytes(32).toString('hex')}`,
    'ADMIN_EMAIL=admin@example.com',
    'ADMIN_PASSWORD=Admin@12345',
    '',
  ].join('\n'));
  console.log('Created .env');
}
