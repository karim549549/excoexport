"use client";

import { useBundle } from "../hooks/use-bundle";
import { catalog } from "../model/catalog";
import styles from "./bundle-builder.module.css";
import { ReviewPanel } from "./review-panel";
import { StepList } from "./step-list";

export function BundleBuilder() {
  const { state, dispatch } = useBundle();

  return (
    <main className={styles.page}>
      <h1 className={styles.heading}>Let’s get started!</h1>
      <StepList catalog={catalog} state={state} dispatch={dispatch} />
      <ReviewPanel catalog={catalog} state={state} dispatch={dispatch} />
    </main>
  );
}
