import Image from "next/image";
import { classNames } from "@/lib/class-names";
import type { Variant } from "bundle-builder-shared/catalog";
import styles from "./variant-picker.module.css";

type VariantPickerProps = {
  productName: string;
  variants: Variant[];
  selectedId?: string;
  onSelect: (variantId: string) => void;
};

export function VariantPicker({ productName, variants, selectedId, onSelect }: VariantPickerProps) {
  return (
    <div role="group" aria-label={`${productName} colour`} className={styles.variants}>
      {variants.map(({ id, label, swatch, chipWidth, labelWidth }) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === selectedId}
          className={classNames(styles.chip, id === selectedId && styles.selected)}
          style={chipWidth ? { width: chipWidth } : undefined}
          onClick={() => onSelect(id)}
        >
          <Image
            src={swatch.src}
            alt=""
            width={swatch.width}
            height={swatch.height}
            style={{ width: swatch.width, height: swatch.height }}
          />
          <span className={styles.label} style={{ width: labelWidth }}>
            {label}
          </span>
        </button>
      ))}
    </div>
  );
}
