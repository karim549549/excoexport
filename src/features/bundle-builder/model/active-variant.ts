import { lineKey } from "@bundle-builder/shared/bundle";
import type { BundleState, Product } from "@bundle-builder/shared/catalog";

export function activeVariantId(state: BundleState, product: Product): string | undefined {
  return state.activeVariants[product.id] ?? product.variants?.[0]?.id;
}

export function activeQuantity(state: BundleState, product: Product): number {
  return state.quantities[lineKey(product, activeVariantId(state, product))] ?? 0;
}
