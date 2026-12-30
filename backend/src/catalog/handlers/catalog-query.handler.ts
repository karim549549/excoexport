import type { Catalog } from 'bundle-builder-shared/catalog';
import { Injectable } from '@nestjs/common';
import { asc } from 'drizzle-orm';
import { BaseQueryHandler } from '../../common/handlers/base-query.handler';
import type { Transaction } from '../../database/database';
import {
  catalogSettings,
  categories,
  products,
  productVariants,
  steps,
} from '../../database/tables';

@Injectable()
export class CatalogQueryHandler extends BaseQueryHandler {
  /** The whole catalog, or `null` before the first import. */
  async findCatalog(): Promise<Catalog | null> {
    const db = this.connection();
    const [[settings], stepRows, categoryRows, productRows, variantRows] =
      await Promise.all([
        db.select().from(catalogSettings).limit(1),
        db.select().from(steps).orderBy(asc(steps.position)),
        db.select().from(categories).orderBy(asc(categories.position)),
        db.select().from(products).orderBy(asc(products.position)),
        db
          .select()
          .from(productVariants)
          .orderBy(asc(productVariants.position)),
      ]);
    if (!settings) return null;

    return {
      steps: stepRows.map(({ id, title, icon }) => ({ id, title, icon })),
      categories: categoryRows.map(({ id, title, layout }) => ({
        id,
        title,
        ...layout,
      })),
      products: productRows.map(({ position: _, presentation, ...row }) => {
        const variants = variantRows
          .filter(({ productId }) => productId === row.id)
          .map(({ id, label, swatch, chipWidth, labelWidth }) => ({
            id,
            label,
            swatch,
            chipWidth: chipWidth ?? undefined,
            labelWidth: labelWidth ?? undefined,
          }));
        return {
          ...row,
          ...presentation,
          bundlePrice: row.bundlePrice ?? undefined,
          limits: row.limits ?? undefined,
          variants: variants.length > 0 ? variants : undefined,
        };
      }),
      shipping: settings.shipping,
      financing: settings.financing,
      initialState: settings.initialState,
    };
  }

  async replaceCatalog(
    catalog: Catalog,
    transaction: Transaction,
  ): Promise<void> {
    await transaction.delete(catalogSettings);
    await transaction.delete(productVariants);
    await transaction.delete(products);
    await transaction.delete(categories);
    await transaction.delete(steps);

    await transaction
      .insert(steps)
      .values(catalog.steps.map((step, position) => ({ ...step, position })));
    await transaction.insert(categories).values(
      catalog.categories.map(({ id, title, ...layout }, position) => ({
        id,
        title,
        layout,
        position,
      })),
    );
    await transaction.insert(products).values(
      catalog.products.map((product, position) => {
        const {
          id,
          stepId,
          categoryId,
          name,
          billing,
          price,
          bundlePrice,
          limits,
          variants: _,
          ...presentation
        } = product;
        return {
          id,
          position,
          stepId,
          categoryId,
          name,
          billing,
          price,
          bundlePrice,
          limits,
          presentation,
        };
      }),
    );
    const variantRows = catalog.products.flatMap(({ id, variants = [] }) =>
      variants.map((variant, position) => ({
        ...variant,
        productId: id,
        position,
      })),
    );
    if (variantRows.length > 0) {
      await transaction.insert(productVariants).values(variantRows);
    }
    await transaction.insert(catalogSettings).values({
      id: 1,
      shipping: catalog.shipping,
      financing: catalog.financing,
      initialState: catalog.initialState,
    });
  }
}
