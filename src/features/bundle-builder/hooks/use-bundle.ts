"use client";

import { parseBundle } from "bundle-builder-shared/bundle";
import type { Catalog } from "bundle-builder-shared/catalog";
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
    // Every save writes this browser's copy first, so it is never older than the one in the API.
    const stored = readStoredBundle(catalog);
    if (stored) {
      dispatch({ type: "restored", state: stored });
      return;
    }
    const id = readBundleId();
    if (!id) return;

    let isCurrent = true;
    fetchSavedBundle(id).then((saved) => {
      const state = saved && parseBundle(catalog, saved.state);
      const isUntouched = latestState.current === catalog.initialState;
      if (state && isCurrent && isUntouched) dispatch({ type: "restored", state });
    });
    return () => {
      isCurrent = false;
    };
  }, [catalog]);

  return { state, dispatch };
}
