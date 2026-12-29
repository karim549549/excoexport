import bundle from '@bundle-builder/shared/bundle.json';
import { CatalogSchema } from '@bundle-builder/shared/catalog';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { CatalogService } from './catalog/catalog.service';

/** Loads bundle.json into the database, replacing the catalog that is there. */
async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  await app.get(CatalogService).importCatalog(CatalogSchema.parse(bundle));
  await app.close();
}
void seed();
