import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('DATABASE_URL is not set in .env file');
}

if (
  databaseUrl.includes('[user]') ||
  databaseUrl.includes('[password]') ||
  databaseUrl.includes('[neon_hostname]') ||
  databaseUrl.includes('[dbname]')
) {
  throw new Error('DATABASE_URL still contains placeholder values. Replace it in .env with your real Neon connection string before running migrations.');
}

export default defineConfig({
  schema: './src/db/schema.js',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
});
