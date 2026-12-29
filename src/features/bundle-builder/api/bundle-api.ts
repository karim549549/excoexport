import { type Order, OrderSchema, type SavedBundle, SavedBundleSchema } from "@bundle-builder/shared/api";
import type { BundleState } from "@bundle-builder/shared/catalog";
import type { z } from "zod";

/* Every call answers null when the API is not available, because the page works without it. */

export function fetchSavedBundle(id: string): Promise<SavedBundle | null> {
  return request(SavedBundleSchema, `saved-bundles/${id}`);
}

/** Updates the bundle saved before, or saves a new one. */
export async function sendBundle(state: BundleState, id: string | null): Promise<SavedBundle | null> {
  const updated = id && (await request(SavedBundleSchema, `saved-bundles/${id}`, "PUT", state));
  return updated || request(SavedBundleSchema, "saved-bundles", "POST", state);
}

export function sendOrder(quantities: BundleState["quantities"]): Promise<Order | null> {
  return request(OrderSchema, "orders", "POST", { quantities });
}

async function request<T>(
  schema: z.ZodType<T>,
  path: string,
  method = "GET",
  body?: object,
): Promise<T | null> {
  try {
    const response = await fetch(`/api/${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });
    return response.ok ? schema.parse(await response.json()) : null;
  } catch {
    return null;
  }
}
