import { Module } from '@nestjs/common';
import { CatalogController } from './catalog.controller';
import { CatalogService } from './catalog.service';
import { BundleValidationHandler } from './handlers/bundle-validation.handler';
import { CatalogQueryHandler } from './handlers/catalog-query.handler';

@Module({
  controllers: [CatalogController],
  providers: [CatalogService, CatalogQueryHandler, BundleValidationHandler],
  exports: [CatalogService],
})
export class CatalogModule {}
