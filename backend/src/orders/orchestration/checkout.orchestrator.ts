import type { Order } from '@bundle-builder/shared/api';
import type { Quantities } from '@bundle-builder/shared/catalog';
import { Injectable } from '@nestjs/common';
import { CatalogService } from '../../catalog/catalog.service';
import { TransactionManager } from '../../common/services/transaction-manager.service';
import { OrderQueryHandler } from '../handlers/order-query.handler';
import { OrderPricingPolicy } from '../policies/order-pricing.policy';

/** Turns a bundle into an order. Prices come from our catalog, never from the request. */
@Injectable()
export class CheckoutOrchestrator {
  constructor(
    private readonly catalogService: CatalogService,
    private readonly orderPricingPolicy: OrderPricingPolicy,
    private readonly transactionManager: TransactionManager,
    private readonly orderQueryHandler: OrderQueryHandler,
  ) {}

  async execute(quantities: Quantities): Promise<Order> {
    const catalog = await this.catalogService.validateBundle(quantities);
    const priced = this.orderPricingPolicy.price(catalog, quantities);

    const id = await this.transactionManager.run(async (transaction) => {
      const orderId = await this.orderQueryHandler.insertOrder(
        priced,
        transaction,
      );
      await this.orderQueryHandler.insertLines(
        orderId,
        priced.lines,
        transaction,
      );
      return orderId;
    });

    return { id, ...priced };
  }
}
