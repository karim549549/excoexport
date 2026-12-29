import { Module } from '@nestjs/common';
import { CatalogModule } from '../catalog/catalog.module';
import { OrderQueryHandler } from './handlers/order-query.handler';
import { CheckoutOrchestrator } from './orchestration/checkout.orchestrator';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { OrderPricingPolicy } from './policies/order-pricing.policy';

@Module({
  imports: [CatalogModule],
  controllers: [OrdersController],
  providers: [
    OrdersService,
    CheckoutOrchestrator,
    OrderPricingPolicy,
    OrderQueryHandler,
  ],
  exports: [OrdersService],
})
export class OrdersModule {}
