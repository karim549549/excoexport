import {
  type Checkout,
  CheckoutSchema,
  type Order,
  OrderSchema,
} from '@bundle-builder/shared/api';
import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiErrorResponses } from '../common/decorators/api-error-responses.decorator';
import { ApiSchemaResponse } from '../common/decorators/api-schema-response.decorator';
import { OrdersService } from './orders.service';

@ApiTags('orders')
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @ApiOperation({ summary: 'Check out a bundle. Nothing is charged' })
  @ApiSchemaResponse({
    status: 201,
    description: 'The order, priced by the server',
    schema: OrderSchema,
  })
  @ApiErrorResponses(400, 503)
  checkout(
    @Body({ schema: CheckoutSchema }) { quantities }: Checkout,
  ): Promise<Order> {
    return this.ordersService.checkout(quantities);
  }
}
