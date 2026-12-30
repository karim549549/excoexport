import { parseBundle } from "bundle-builder-shared/bundle";
import bundle from "bundle-builder-shared/bundle.json";
import { type BundleState, CatalogSchema, type Product } from "bundle-builder-shared/catalog";
import { bundleTotals, reviewGroups, selectedProductCount } from "bundle-builder-shared/pricing";
import { afterEach, describe, expect, it, vi } from "vitest";
import { formatMoney } from "@/lib/format-money";
import { activeQuantity } from "./active-variant";
import { bundleReducer } from "./bundle-reducer";
import { readStoredBundle, storeBundle } from "./saved-bundle";

const catalog = CatalogSchema.parse(bundle);
const initial = catalog.initialState;

function product(id: string): Product {
  const found = catalog.products.find((item) => item.id === id);
  if (!found) throw new Error(`Unknown product ${id}`);
  return found;
}

function setQuantity(state: BundleState, id: string, quantity: number, variantId?: string) {
  return bundleReducer(state, { type: "quantityChanged", product: product(id), variantId, quantity });
}

const lines = (state: BundleState) => reviewGroups(catalog, state.quantities).flatMap((group) => group.lines);

describe("initial bundle", () => {
  it("adds up to the totals in the design", () => {
    const totals = bundleTotals(catalog, reviewGroups(catalog, initial.quantities));
    expect(formatMoney(totals.current)).toBe("$187.89");
    expect(formatMoney(totals.compareAt)).toBe("$238.81");
    expect(formatMoney(totals.savings)).toBe("$50.92");
    expect(formatMoney(totals.monthlyFinancing)).toBe("$19.19");
  });

  it("shows the line prices in the design", () => {
    expect(lines(initial).map((line) => [line.name, line.quantity, formatMoney(line.price.current)])).toEqual([
      ["Wyze Cam v4", 1, "$27.98"],
      ["Wyze Cam Pan v3", 2, "$47.98"],
      ["Wyze Sense Motion Sensor", 2, "$59.98"],
      ["Wyze Sense Hub (Required)", 1, "$0.00"],
      ["Wyze MicroSD Card (256GB)", 2, "$41.96"],
      ["Cam Unlimited", 1, "$9.99"],
    ]);
  });

  it("counts selected products per step", () => {
    expect(catalog.steps.map((step) => selectedProductCount(catalog, initial.quantities, step.id))).toEqual([2, 1, 2, 1]);
  });
});

describe("variants", () => {
  it("keeps a separate quantity for each colour", () => {
    const twoWhite = setQuantity(initial, "cam-v4", 2, "white");
    const onBlack = bundleReducer(twoWhite, { type: "variantSelected", productId: "cam-v4", variantId: "black" });
    expect(activeQuantity(onBlack, product("cam-v4"))).toBe(0);

    const both = setQuantity(onBlack, "cam-v4", 1, "black");
    expect(lines(both).slice(0, 2).map((line) => [line.name, line.quantity])).toEqual([
      ["Wyze Cam v4 (White)", 2],
      ["Wyze Cam v4 (Black)", 1],
    ]);
    expect(selectedProductCount(catalog, both.quantities, "cameras")).toBe(2);
  });
});

describe("colour in the review", () => {
  it("is named when the only colour chosen is not the first one", () => {
    const onlyBlack = setQuantity(setQuantity(initial, "cam-v4", 0, "white"), "cam-v4", 1, "black");
    expect(lines(onlyBlack)[0].name).toBe("Wyze Cam v4 (Black)");
  });
});

describe("quantity limits", () => {
  it("never goes below zero and drops the line at zero", () => {
    const none = setQuantity(initial, "cam-v4", -1, "white");
    expect(lines(none).some((line) => line.product.id === "cam-v4")).toBe(false);
  });

  it("keeps the required hub at one", () => {
    expect(setQuantity(initial, "sense-hub", 0).quantities["sense-hub"]).toBe(1);
    expect(setQuantity(initial, "sense-hub", 5).quantities["sense-hub"]).toBe(1);
  });
});

describe("saved bundle", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("is read back from the browser with the latest save", () => {
    const storage = new Map<string, string>();
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (key: string) => storage.get(key) ?? null,
        setItem: (key: string, value: string) => storage.set(key, value),
      },
    });
    expect(readStoredBundle(catalog)).toBeNull();

    storeBundle(setQuantity(initial, "cam-v4", 2, "white"));
    const latest = bundleReducer(setQuantity(initial, "cam-v4", 3, "black"), {
      type: "variantSelected",
      productId: "cam-v4",
      variantId: "black",
    });
    expect(storeBundle(latest)).toBe(true);
    expect(readStoredBundle(catalog)).toEqual(latest);
  });

  it("comes back exactly as it was saved", () => {
    let state = setQuantity(initial, "cam-floodlight-v2", 3, "black");
    state = bundleReducer(state, { type: "variantSelected", productId: "cam-floodlight-v2", variantId: "black" });
    state = bundleReducer(state, { type: "stepOpened", stepId: "sensors" });
    expect(parseBundle(catalog, JSON.parse(JSON.stringify(state)))).toEqual(state);
  });

  it("ignores broken data and unknown products", () => {
    expect(parseBundle(catalog, null)).toBeNull();
    expect(parseBundle(catalog, { quantities: { gone: 4, "cam-v4:white": "x" } })).toEqual({
      openStepId: null,
      activeVariants: {},
      quantities: { "sense-hub": 1 },
    });
  });
});
