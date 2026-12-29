import bundle from "../data/bundle.json";
import type { Catalog, LineKey, Product } from "./types";

export const catalog = bundle as Catalog;

const DEFAULT_LIMITS = { min: 0, max: 99 };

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
