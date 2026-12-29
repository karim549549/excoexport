import { clampQuantity, productLineKeys } from "./catalog";
import type { BundleState, Catalog } from "./types";

const STORAGE_KEY = "bundle-builder:v1";

export function saveBundle(state: BundleState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function loadBundle(catalog: Catalog): BundleState | null {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored ? parseBundle(catalog, JSON.parse(stored)) : null;
  } catch {
    return null;
  }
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
