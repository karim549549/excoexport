import type { Order } from '@bundle-builder/shared/api';
import type { Quantities } from '@bundle-builder/shared/catalog';
import { Injectable } from '@nestjs/common';
import { CheckoutOrchestrator } from './orchestration/checkout.orchestrator';

@Injectable()
export class OrdersService {
  constructor(private readonly checkoutOrchestrator: CheckoutOrchestrator) {}

  checkout(quantities: Quantities): Promise<Order> {
    return this.checkoutOrchestrator.execute(quantities);
  }
}
