// Creates the admin account and a few sample events. Safe to run more than once.
import bcrypt from 'bcryptjs';
import { env } from './config.js';
import { openDatabase } from './db.js';
import { EventRepository, type EventData } from './repositories/eventRepository.js';
import { UserRepository } from './repositories/userRepository.js';

const db = openDatabase(env('DATABASE_PATH'));
const users = new UserRepository(db);
const events = new EventRepository(db);

const email = env('ADMIN_EMAIL').toLowerCase();
if (!users.findByEmail(email)) {
  users.create('Admin', email, bcrypt.hashSync(env('ADMIN_PASSWORD'), 10), 'admin');
}

const inDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();
const samples: EventData[] = [
  { code: 'MUS-101', name: 'Monsoon Beats Live', venue: 'Phoenix Arena, Mumbai', category: 'concert', startsAt: inDays(14), price: 1499, seatsAvailable: 250 },
  { code: 'TEC-202', name: 'DevConf India', venue: 'BIEC, Bengaluru', category: 'conference', startsAt: inDays(30), price: 2999, seatsAvailable: 400 },
  { code: 'SPT-303', name: 'City Derby Final', venue: 'Salt Lake Stadium, Kolkata', category: 'sports', startsAt: inDays(7), price: 599, seatsAvailable: 5 },
  { code: 'THR-404', name: 'The Last Monologue', venue: 'Prithvi Theatre, Mumbai', category: 'theatre', startsAt: inDays(21), price: 450, seatsAvailable: 0 },
];
for (const sample of samples) {
  if (!events.isCodeTaken(sample.code)) events.create(sample);
}
console.log(`Seeded. Admin login: ${email}`);
