import { quantityLimits } from "bundle-builder-shared/bundle";
import type { Catalog, Category, Product } from "bundle-builder-shared/catalog";
import type { ReviewLine } from "bundle-builder-shared/pricing";
import Image from "next/image";
import type { CSSProperties, Dispatch } from "react";
import { Price } from "@/components/ui/price";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { classNames } from "@/lib/class-names";
import type { BundleAction } from "../model/bundle-reducer";
import styles from "./review-line.module.css";

type ProductLineProps = {
  line: ReviewLine;
  priceAlign: Category["priceAlign"];
  dispatch: Dispatch<BundleAction>;
};

export function ProductLine({ line, priceAlign, dispatch }: ProductLineProps) {
  const { product, variant, name, quantity, price } = line;
  const { scale = 1, height = 41 } = product.thumbnail ?? {};

  return (
    <div
      className={classNames(styles.line, priceAlign === "top" && styles.priceOnTop)}
      style={
        { "--price-width": product.thumbnail?.priceWidth && `${product.thumbnail.priceWidth}px` } as CSSProperties
      }
    >
      <div className={styles.thumbnail} style={{ height }}>
        <Image
          src={product.image.src}
          alt=""
          width={41}
          height={41}
          style={{ width: `${scale * 100}%`, height: `${scale * 100}%` }}
        />
      </div>
      <span className={styles.name}>{name}</span>
      <QuantityStepper
        variant="review"
        label={name}
        quantity={quantity}
        {...quantityLimits(product)}
        onChange={(next) =>
          dispatch({ type: "quantityChanged", product, variantId: variant?.id, quantity: next })
        }
      />
      <Price variant="review" {...price} />
    </div>
  );
}

type PlanLineProps = { line: ReviewLine; brandedName: NonNullable<Product["brandedName"]> };

export function PlanLine({ line, brandedName }: PlanLineProps) {
  return (
    <div className={styles.plan}>
      <span className={styles.planName}>
        <Image src={line.product.image.src} alt="" width={20} height={24} unoptimized />
        <span>
          {brandedName.plain} <span className="text-brand">{brandedName.accent}</span>
        </span>
      </span>
      <Price variant="review" {...line.price} suffix="/mo" />
    </div>
  );
}

export function ShippingLine({ label, price }: Catalog["shipping"]) {
  return (
    <div className={styles.line}>
      <div className={styles.thumbnail}>
        <Image src="/icons/delivery.svg" alt="" width={29} height={29} unoptimized />
      </div>
      <span className={styles.name}>{label}</span>
      <Price variant="review" {...price} />
    </div>
  );
}
