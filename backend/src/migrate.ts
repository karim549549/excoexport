import { NestFactory } from '@nestjs/core';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Pool } from 'pg';
import { AppModule } from './app.module';

/** Applies the migrations without drizzle-kit, which is not in the production image. */
async function runMigrations() {
  const app = await NestFactory.createApplicationContext(AppModule);
  await migrate(drizzle(app.get(Pool)), { migrationsFolder: 'drizzle' });
  await app.close();
}
void runMigrations();
