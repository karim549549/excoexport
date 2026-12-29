import { productLineKeys, quantityLimits } from '@bundle-builder/shared/bundle';
import type { Catalog, Quantities } from '@bundle-builder/shared/catalog';
import { Injectable } from '@nestjs/common';
import { BaseValidationHandler } from '../../common/handlers/base-validation.handler';

@Injectable()
export class BundleValidationHandler extends BaseValidationHandler {
  /** A bundle holds only products we sell, each within its own limits. */
  validateBundle(catalog: Catalog, quantities: Quantities): void {
    this.validateKnownProducts(catalog, quantities);
    this.validateLimits(catalog, quantities);
  }

  private validateKnownProducts(
    catalog: Catalog,
    quantities: Quantities,
  ): void {
    const known = new Set(catalog.products.flatMap(productLineKeys));
    const unknown = Object.keys(quantities).find((key) => !known.has(key));
    if (unknown) this.fail('Unknown product', `quantities.${unknown}`);
  }

  private validateLimits(catalog: Catalog, quantities: Quantities): void {
    for (const product of catalog.products) {
      const { min, max } = quantityLimits(product);
      for (const key of productLineKeys(product)) {
        const quantity = quantities[key] ?? 0;
        if (quantity < min || quantity > max) {
          this.fail(
            `${product.name} must be between ${min} and ${max}`,
            `quantities.${key}`,
          );
        }
      }
    }
  }
}
