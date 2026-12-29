import { clampQuantity, lineKey } from "@bundle-builder/shared/bundle";
import type { BundleState, Product, StepId } from "@bundle-builder/shared/catalog";

export type BundleAction =
  | { type: "quantityChanged"; product: Product; variantId?: string; quantity: number }
  | { type: "variantSelected"; productId: string; variantId: string }
  | { type: "stepToggled"; stepId: StepId }
  | { type: "stepOpened"; stepId: StepId }
  | { type: "restored"; state: BundleState };

export function bundleReducer(state: BundleState, action: BundleAction): BundleState {
  switch (action.type) {
    case "quantityChanged": {
      const key = lineKey(action.product, action.variantId);
      const quantity = clampQuantity(action.product, action.quantity);
      return { ...state, quantities: { ...state.quantities, [key]: quantity } };
    }
    case "variantSelected":
      return {
        ...state,
        activeVariants: { ...state.activeVariants, [action.productId]: action.variantId },
      };
    case "stepToggled":
      return { ...state, openStepId: state.openStepId === action.stepId ? null : action.stepId };
    case "stepOpened":
      return { ...state, openStepId: action.stepId };
    case "restored":
      return action.state;
  }
}
