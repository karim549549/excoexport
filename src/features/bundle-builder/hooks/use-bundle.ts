"use client";

import { parseBundle } from "@bundle-builder/shared/bundle";
import type { Catalog } from "@bundle-builder/shared/catalog";
import { useEffect, useReducer, useRef } from "react";
import { fetchSavedBundle } from "../api/bundle-api";
import { bundleReducer } from "../model/bundle-reducer";
import { readBundleId, readStoredBundle } from "../model/saved-bundle";

export function useBundle(catalog: Catalog) {
  const [state, dispatch] = useReducer(bundleReducer, catalog.initialState);
  const latestState = useRef(state);

  useEffect(() => {
    latestState.current = state;
  }, [state]);

  useEffect(() => {
    const stored = readStoredBundle(catalog);
    if (!stored) return;
    // This browser's copy shows at once. The saved one replaces it unless the shopper is already editing.
    dispatch({ type: "restored", state: stored });
    const id = readBundleId();
    if (!id) return;

    let isCurrent = true;
    fetchSavedBundle(id).then((saved) => {
      const state = saved && parseBundle(catalog, saved.state);
      const isUntouched = latestState.current === stored;
      if (state && isCurrent && isUntouched) dispatch({ type: "restored", state });
    });
    return () => {
      isCurrent = false;
    };
  }, [catalog]);

  return { state, dispatch };
}
