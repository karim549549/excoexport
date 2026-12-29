import { Module } from '@nestjs/common';
import { CatalogModule } from '../catalog/catalog.module';
import { SavedBundleQueryHandler } from './handlers/saved-bundle-query.handler';
import { SavedBundlesController } from './saved-bundles.controller';
import { SavedBundlesService } from './saved-bundles.service';

@Module({
  imports: [CatalogModule],
  controllers: [SavedBundlesController],
  providers: [SavedBundlesService, SavedBundleQueryHandler],
  exports: [SavedBundlesService],
})
export class SavedBundlesModule {}
