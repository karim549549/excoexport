import { type BundleState, type Catalog, type LineKey, MAX_QUANTITY, type Product } from "./catalog.js";

const DEFAULT_LIMITS = { min: 0, max: MAX_QUANTITY };

export function lineKey(product: Product, variantId?: string): LineKey {
  return variantId ? `${product.id}:${variantId}` : product.id;
}

export function productLineKeys(product: Product): LineKey[] {
  return product.variants?.map((variant) => lineKey(product, variant.id)) ?? [product.id];
}

export function quantityLimits(product: Product) {
  return product.limits ?? DEFAULT_LIMITS;
}

export function clampQuantity(product: Product, quantity: number): number {
  const { min, max } = quantityLimits(product);
  return Math.min(max, Math.max(min, Math.trunc(quantity)));
}

/** Keeps only what the current catalog still knows, so an old save cannot break the page. */
export function parseBundle(catalog: Catalog, value: unknown): BundleState | null {
  if (!isRecord(value) || !isRecord(value.quantities)) return null;

  const savedQuantities = value.quantities;
  const savedVariants = isRecord(value.activeVariants) ? value.activeVariants : {};
  const quantities: BundleState["quantities"] = {};
  const activeVariants: BundleState["activeVariants"] = {};

  for (const product of catalog.products) {
    for (const key of productLineKeys(product)) {
      const saved = savedQuantities[key];
      const quantity = clampQuantity(product, Number.isFinite(saved) ? Number(saved) : 0);
      if (quantity > 0) quantities[key] = quantity;
    }
    const variant = product.variants?.find(({ id }) => id === savedVariants[product.id]);
    if (variant) activeVariants[product.id] = variant.id;
  }

  const openStep = catalog.steps.find(({ id }) => id === value.openStepId);
  return { openStepId: openStep?.id ?? null, activeVariants, quantities };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
