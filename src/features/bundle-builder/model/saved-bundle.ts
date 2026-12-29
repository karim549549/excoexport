import { parseBundle } from "@bundle-builder/shared/bundle";
import type { BundleState, Catalog } from "@bundle-builder/shared/catalog";

const STATE_KEY = "bundle-builder:v1";
/** The id of the same bundle in the API. */
const ID_KEY = "bundle-builder:id";

export function storeBundle(state: BundleState): boolean {
  return write(STATE_KEY, JSON.stringify(state));
}

export function readStoredBundle(catalog: Catalog): BundleState | null {
  try {
    return parseBundle(catalog, JSON.parse(read(STATE_KEY) ?? "null"));
  } catch {
    return null;
  }
}

export function storeBundleId(id: string): void {
  write(ID_KEY, id);
}

export function readBundleId(): string | null {
  return read(ID_KEY);
}

/* A browser can refuse storage, for example in private mode. */

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}
