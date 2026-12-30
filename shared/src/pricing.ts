import { lineKey, productLineKeys } from "./bundle.js";
import type { Catalog, Category, LineKey, Price, Product, Quantities, StepId, Variant } from "./catalog.js";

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

export function isProductSelected(quantities: Quantities, product: Product): boolean {
  return productLineKeys(product).some((key) => (quantities[key] ?? 0) > 0);
}

/** Counts products, not units: two colours of one camera are one selected product. */
export function selectedProductCount(catalog: Catalog, quantities: Quantities, stepId: StepId): number {
  return catalog.products.filter(
    (product) => product.stepId === stepId && isProductSelected(quantities, product),
  ).length;
}

export function reviewGroups(catalog: Catalog, quantities: Quantities): ReviewGroup[] {
  return catalog.categories
    .map((category) => ({
      ...category,
      lines: catalog.products
        .filter((product) => product.categoryId === category.id)
        .flatMap((product) => productLines(quantities, product)),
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

function productLines(quantities: Quantities, product: Product): ReviewLine[] {
  const options: (Variant | undefined)[] = product.variants ?? [undefined];
  const chosen = options.filter((variant) => (quantities[lineKey(product, variant?.id)] ?? 0) > 0);

  // The design leaves the colour out for the first one alone. Any other choice has to say it.
  const showsColour = chosen.length > 1 || chosen[0] !== options[0];

  return chosen.map((variant) => {
    const key = lineKey(product, variant?.id);
    const quantity = quantities[key];
    return {
      key,
      product,
      variant,
      name: showsColour && variant ? `${product.name} (${variant.label})` : product.name,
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
