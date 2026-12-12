import { createApp } from './app.js';
import { env } from './config.js';
import { openDatabase } from './db.js';

const port = Number(process.env.PORT ?? 3000);
const app = createApp({ db: openDatabase(env('DATABASE_PATH')), jwtSecret: env('JWT_SECRET') });

app.listen(port, () => console.log(`API running on http://localhost:${port}`));
