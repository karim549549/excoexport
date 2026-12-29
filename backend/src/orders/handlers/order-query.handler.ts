import { Injectable } from '@nestjs/common';
import { BaseQueryHandler } from '../../common/handlers/base-query.handler';
import type { Transaction } from '../../database/database';
import { orderLines, orders } from '../../database/tables';

@Injectable()
export class OrderQueryHandler extends BaseQueryHandler {
  async insertOrder(
    order: Pick<typeof orders.$inferInsert, 'total' | 'savings'>,
    transaction: Transaction,
  ): Promise<string> {
    const [{ id }] = await this.connection(transaction)
      .insert(orders)
      .values({ total: order.total, savings: order.savings })
      .returning({ id: orders.id });
    return id;
  }

  async insertLines(
    orderId: string,
    lines: Omit<typeof orderLines.$inferInsert, 'orderId' | 'position'>[],
    transaction: Transaction,
  ): Promise<void> {
    await this.connection(transaction)
      .insert(orderLines)
      .values(lines.map((line, position) => ({ ...line, orderId, position })));
  }
}
