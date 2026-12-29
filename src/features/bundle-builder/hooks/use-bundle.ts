"use client";

import { useEffect, useReducer } from "react";
import { bundleReducer } from "../model/bundle-reducer";
import { catalog } from "../model/catalog";
import { loadBundle } from "../model/saved-bundle";

export function useBundle() {
  const [state, dispatch] = useReducer(bundleReducer, catalog.initialState);

  useEffect(() => {
    const saved = loadBundle(catalog);
    if (saved) dispatch({ type: "restored", state: saved });
  }, []);

  return { state, dispatch };
}
