import bundle from "@bundle-builder/shared/bundle.json";
import { type Catalog, CatalogSchema } from "@bundle-builder/shared/catalog";
import { cacheLife } from "next/cache";
import { API_URL } from "@/lib/api-url";

/** The catalog from the API, or the same data from bundle.json when the API is not running. */
export async function getCatalog(): Promise<Catalog> {
  "use cache";
  cacheLife("minutes");

  try {
    const response = await fetch(`${API_URL}/catalog`, { signal: AbortSignal.timeout(3000) });
    if (!response.ok) throw new Error(`The API answered ${response.status}`);
    return CatalogSchema.parse(await response.json());
  } catch (error) {
    console.warn("Using bundle.json, the catalog API is not available:", String(error));
    return CatalogSchema.parse(bundle);
  }
}
