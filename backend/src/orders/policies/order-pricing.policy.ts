import type { Order } from '@bundle-builder/shared/api';
import type { Catalog, Quantities } from '@bundle-builder/shared/catalog';
import { bundleTotals, reviewGroups } from '@bundle-builder/shared/pricing';
import { Injectable } from '@nestjs/common';

export type PricedOrder = Omit<Order, 'id' | 'lines'> & {
  lines: (Order['lines'][number] & { lineKey: string })[];
};

/** What a bundle costs, with the same calculation the page shows. */
@Injectable()
export class OrderPricingPolicy {
  price(catalog: Catalog, quantities: Quantities): PricedOrder {
    const groups = reviewGroups(catalog, quantities);
    const { current, savings } = bundleTotals(catalog, groups);
    return {
      total: current,
      savings,
      lines: groups
        .flatMap((group) => group.lines)
        .map(({ key, name, quantity, price }) => ({
          lineKey: key,
          name,
          quantity,
          total: price.current,
        })),
    };
  }
}
