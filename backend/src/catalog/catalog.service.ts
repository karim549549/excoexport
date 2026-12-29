import type { Catalog, Quantities } from '@bundle-builder/shared/catalog';
import { Injectable } from '@nestjs/common';
import { TransactionManager } from '../common/services/transaction-manager.service';
import { CatalogNotReadyException } from './exceptions/catalog-not-ready.exception';
import { BundleValidationHandler } from './handlers/bundle-validation.handler';
import { CatalogQueryHandler } from './handlers/catalog-query.handler';

@Injectable()
export class CatalogService {
  constructor(
    private readonly catalogQueryHandler: CatalogQueryHandler,
    private readonly bundleValidationHandler: BundleValidationHandler,
    private readonly transactionManager: TransactionManager,
  ) {}

  async getCatalog(): Promise<Catalog> {
    const catalog = await this.catalogQueryHandler.findCatalog();
    if (!catalog) throw new CatalogNotReadyException();
    return catalog;
  }

  /** Checks a bundle and returns the catalog it was checked against. */
  async validateBundle(quantities: Quantities): Promise<Catalog> {
    const catalog = await this.getCatalog();
    this.bundleValidationHandler.validateBundle(catalog, quantities);
    return catalog;
  }

  async importCatalog(catalog: Catalog): Promise<void> {
    await this.transactionManager.run((transaction) =>
      this.catalogQueryHandler.replaceCatalog(catalog, transaction),
    );
  }
}
