import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('DATABASE_URL is not defined');
}

if (
  databaseUrl.includes('[user]') ||
  databaseUrl.includes('[password]') ||
  databaseUrl.includes('[neon_hostname]') ||
  databaseUrl.includes('[dbname]')
) {
  throw new Error('DATABASE_URL still contains placeholder values. Replace it in .env with your real Neon connection string before running the CRUD demo.');
}

export const pool = new Pool({
  connectionString: databaseUrl,
});

export const db = drizzle(pool);
