import type {
  BundleState,
  Catalog,
  Category,
  Price,
  Product,
  ProductPresentation,
  Step,
  Variant,
} from 'bundle-builder-shared/catalog';
import {
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

/* Prices are in cents. What only changes the look of the page is kept as JSON. */

export const steps = pgTable('step', {
  id: text().primaryKey(),
  position: integer().notNull(),
  title: text().notNull(),
  icon: jsonb().$type<Step['icon']>().notNull(),
});

export const categories = pgTable('category', {
  id: text().primaryKey(),
  position: integer().notNull(),
  title: text().notNull(),
  layout: jsonb().$type<Omit<Category, 'id' | 'title'>>().notNull(),
});

export const products = pgTable('product', {
  id: text().primaryKey(),
  position: integer().notNull(),
  stepId: text('step_id')
    .notNull()
    .references(() => steps.id),
  categoryId: text('category_id')
    .notNull()
    .references(() => categories.id),
  name: text().notNull(),
  billing: text().$type<Product['billing']>().notNull(),
  price: jsonb().$type<Price>().notNull(),
  bundlePrice: jsonb('bundle_price').$type<Price>(),
  limits: jsonb().$type<Product['limits']>(),
  presentation: jsonb().$type<ProductPresentation>().notNull(),
});

export const productVariants = pgTable(
  'product_variant',
  {
    productId: text('product_id')
      .notNull()
      .references(() => products.id),
    id: text().notNull(),
    position: integer().notNull(),
    label: text().notNull(),
    swatch: jsonb().$type<Variant['swatch']>().notNull(),
    chipWidth: integer('chip_width'),
    labelWidth: integer('label_width'),
  },
  (table) => [primaryKey({ columns: [table.productId, table.id] })],
);

/** One row: what belongs to the whole catalog and not to one product. */
export const catalogSettings = pgTable('catalog_settings', {
  id: integer().primaryKey(),
  shipping: jsonb().$type<Catalog['shipping']>().notNull(),
  financing: jsonb().$type<Catalog['financing']>().notNull(),
  initialState: jsonb('initial_state').$type<BundleState>().notNull(),
});

export const savedBundles = pgTable('saved_bundle', {
  id: uuid().primaryKey().defaultRandom(),
  state: jsonb().$type<BundleState>().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const orders = pgTable('customer_order', {
  id: uuid().primaryKey().defaultRandom(),
  total: integer().notNull(),
  savings: integer().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/** Copies the name and price, so a later catalog change does not rewrite old orders. */
export const orderLines = pgTable(
  'order_line',
  {
    orderId: uuid('order_id')
      .notNull()
      .references(() => orders.id, { onDelete: 'cascade' }),
    position: integer().notNull(),
    lineKey: text('line_key').notNull(),
    name: text().notNull(),
    quantity: integer().notNull(),
    total: integer().notNull(),
  },
  (table) => [primaryKey({ columns: [table.orderId, table.position] })],
);
