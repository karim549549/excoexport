import { Injectable } from '@nestjs/common';
import { sql } from 'drizzle-orm';
import { BaseQueryHandler } from '../../common/handlers/base-query.handler';

@Injectable()
export class HealthQueryHandler extends BaseQueryHandler {
  async ping(): Promise<void> {
    await this.connection().execute(sql`select 1`);
  }
}
