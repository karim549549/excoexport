import { classNames } from "@/lib/class-names";
import { MinusIcon, PlusIcon } from "./icons";
import styles from "./quantity-stepper.module.css";

type QuantityStepperProps = {
  /** Names the product for screen readers. */
  label: string;
  quantity: number;
  min: number;
  max: number;
  variant: "card" | "review";
  onChange: (quantity: number) => void;
};

export function QuantityStepper({ label, quantity, min, max, variant, onChange }: QuantityStepperProps) {
  return (
    <div role="group" aria-label={`${label} quantity`} className={classNames(styles.stepper, styles[variant])}>
      <button
        type="button"
        aria-label={`Remove one ${label}`}
        disabled={quantity <= min}
        className={classNames(styles.button, quantity <= 1 && styles.last)}
        onClick={() => onChange(quantity - 1)}
      >
        <MinusIcon />
      </button>
      <span aria-live="polite" data-quantity={quantity} className={styles.quantity}>
        {quantity}
      </span>
      <button
        type="button"
        aria-label={`Add one ${label}`}
        disabled={quantity >= max}
        className={styles.button}
        onClick={() => onChange(quantity + 1)}
      >
        <PlusIcon />
      </button>
    </div>
  );
}
