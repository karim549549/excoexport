import { Inject, Injectable } from '@nestjs/common';
import {
  DATABASE,
  type Database,
  type Transaction,
} from '../../database/database';

/**
 * Base of every query handler, the only kind of class that reads or writes the database.
 * A query handler does not validate and throws no business error: a missing row is `null`
 * and the caller decides what that means. It calls no service and no other handler.
 */
@Injectable()
export abstract class BaseQueryHandler {
  constructor(@Inject(DATABASE) private readonly database: Database) {}

  /** The open transaction when there is one, otherwise the pool. */
  protected connection(transaction?: Transaction): Database | Transaction {
    return transaction ?? this.database;
  }
}
