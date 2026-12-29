import { setTimeout as wait } from 'node:timers/promises';
import { Inject, Injectable } from '@nestjs/common';
import {
  DATABASE,
  type Database,
  type Transaction,
} from '../../database/database';

const MAX_ATTEMPTS = 3;
const RETRY_DELAY_MS = 100;
/** Postgres rolled the work back because of a deadlock or a conflict, so it is safe to repeat. */
const RETRYABLE_CODES = new Set(['40P01', '40001']);

/** The only way to open a transaction: every write in it is saved, or none is. */
@Injectable()
export class TransactionManager {
  constructor(@Inject(DATABASE) private readonly database: Database) {}

  /** The work can run more than once, so keep only database writes in it. */
  async run<T>(work: (transaction: Transaction) => Promise<T>): Promise<T> {
    for (let attempt = 1; ; attempt++) {
      try {
        return await this.database.transaction(work);
      } catch (error) {
        if (attempt >= MAX_ATTEMPTS || !this.isConflict(error)) throw error;
        await wait(RETRY_DELAY_MS * attempt);
      }
    }
  }

  private isConflict(error: unknown): boolean {
    const cause = error instanceof Error ? (error.cause ?? error) : error;
    return RETRYABLE_CODES.has(String((cause as { code?: unknown })?.code));
  }
}
