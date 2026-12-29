import type { BundleState, Catalog, StepId } from "@bundle-builder/shared/catalog";
import { selectedProductCount } from "@bundle-builder/shared/pricing";
import { type Dispatch, useRef } from "react";
import type { BundleAction } from "../model/bundle-reducer";
import { ProductCard } from "./product-card";
import { StepSection } from "./step-section";
import styles from "./step-list.module.css";

type StepListProps = {
  catalog: Catalog;
  state: BundleState;
  dispatch: Dispatch<BundleAction>;
};

export function StepList({ catalog, state, dispatch }: StepListProps) {
  const headers = useRef(new Map<StepId, HTMLButtonElement>());

  function openStep(stepId: StepId) {
    dispatch({ type: "stepOpened", stepId });
    // Wait for the new layout, so the browser scrolls to where the step ends up.
    requestAnimationFrame(() => headers.current.get(stepId)?.focus());
  }

  return (
    <div className={styles.steps}>
      {catalog.steps.map((step, index) => {
        const nextStep = catalog.steps.at(index + 1);
        return (
          <StepSection
            key={step.id}
            step={step}
            position={`Step ${index + 1} of ${catalog.steps.length}`}
            selectedCount={selectedProductCount(catalog, state.quantities, step.id)}
            isOpen={state.openStepId === step.id}
            nextTitle={nextStep?.title}
            headerRef={(header) => {
              if (header) headers.current.set(step.id, header);
              else headers.current.delete(step.id);
            }}
            onToggle={() => dispatch({ type: "stepToggled", stepId: step.id })}
            onNext={() => nextStep && openStep(nextStep.id)}
          >
            {catalog.products
              .filter((product) => product.stepId === step.id)
              .map((product) => (
                <ProductCard key={product.id} product={product} state={state} dispatch={dispatch} />
              ))}
          </StepSection>
        );
      })}
    </div>
  );
}
