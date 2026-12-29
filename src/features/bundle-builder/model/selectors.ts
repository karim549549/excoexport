import { lineKey, productLineKeys } from "./catalog";
import type { BundleState, Catalog, Category, LineKey, Price, Product, StepId, Variant } from "./types";

export type ReviewLine = {
  key: LineKey;
  product: Product;
  variant?: Variant;
  name: string;
  quantity: number;
  price: Price;
};

export type ReviewGroup = Category & { lines: ReviewLine[] };

export type Totals = {
  current: number;
  compareAt: number;
  savings: number;
  monthlyFinancing: number;
};

export function activeVariantId(state: BundleState, product: Product): string | undefined {
  return state.activeVariants[product.id] ?? product.variants?.[0]?.id;
}

export function activeQuantity(state: BundleState, product: Product): number {
  return state.quantities[lineKey(product, activeVariantId(state, product))] ?? 0;
}

export function isProductSelected(state: BundleState, product: Product): boolean {
  return productLineKeys(product).some((key) => (state.quantities[key] ?? 0) > 0);
}

/** Counts products, not units: two colours of one camera are one selected product. */
export function selectedProductCount(catalog: Catalog, state: BundleState, stepId: StepId): number {
  return catalog.products.filter(
    (product) => product.stepId === stepId && isProductSelected(state, product),
  ).length;
}

export function reviewGroups(catalog: Catalog, state: BundleState): ReviewGroup[] {
  return catalog.categories
    .map((category) => ({
      ...category,
      lines: catalog.products
        .filter((product) => product.categoryId === category.id)
        .flatMap((product) => productLines(state, product)),
    }))
    .filter((group) => group.lines.length > 0);
}

export function bundleTotals(catalog: Catalog, groups: ReviewGroup[]): Totals {
  const lines = groups.flatMap((group) => group.lines);
  const current = lines.reduce((sum, line) => sum + line.price.current, 0);
  const compareAt = lines.reduce(
    (sum, line) => sum + (line.price.compareAt ?? line.price.current),
    0,
  );
  return {
    current,
    compareAt,
    savings: compareAt - current,
    monthlyFinancing: Math.round(current * catalog.financing.monthlyShareOfTotal),
  };
}

function productLines(state: BundleState, product: Product): ReviewLine[] {
  const options: (Variant | undefined)[] = product.variants ?? [undefined];
  const chosen = options.filter(
    (variant) => (state.quantities[lineKey(product, variant?.id)] ?? 0) > 0,
  );

  return chosen.map((variant) => {
    const key = lineKey(product, variant?.id);
    const quantity = state.quantities[key];
    return {
      key,
      product,
      variant,
      name: chosen.length > 1 && variant ? `${product.name} (${variant.label})` : product.name,
      quantity,
      price: multiplyPrice(product.bundlePrice ?? product.price, quantity),
    };
  });
}

function multiplyPrice(unit: Price, quantity: number): Price {
  return {
    current: unit.current * quantity,
    compareAt: unit.compareAt === undefined ? undefined : unit.compareAt * quantity,
  };
}
