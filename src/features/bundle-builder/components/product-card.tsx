import { quantityLimits } from "bundle-builder-shared/bundle";
import type { BundleState, Product } from "bundle-builder-shared/catalog";
import { isProductSelected } from "bundle-builder-shared/pricing";
import Image from "next/image";
import type { CSSProperties, Dispatch } from "react";
import { Price } from "@/components/ui/price";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { classNames } from "@/lib/class-names";
import { activeQuantity, activeVariantId } from "../model/active-variant";
import type { BundleAction } from "../model/bundle-reducer";
import styles from "./product-card.module.css";
import { VariantPicker } from "./variant-picker";

type ProductCardProps = {
  product: Product;
  state: BundleState;
  dispatch: Dispatch<BundleAction>;
};

export function ProductCard({ product, state, dispatch }: ProductCardProps) {
  const { image, cardLayout } = product;
  const variantId = activeVariantId(state, product);
  const isSelected = isProductSelected(state.quantities, product);
  const hasPickedVariant = product.id in state.activeVariants;

  return (
    <article
      className={classNames(styles.card, isSelected && styles.selected)}
      style={
        {
          "--media-width": `${image.width}px`,
          "--media-height": `${image.height}px`,
          "--media-gap": cardLayout?.gap && `${cardLayout.gap}px`,
          "--badge-width": cardLayout?.badgeWidth && `${cardLayout.badgeWidth}px`,
          "--content-width": cardLayout?.contentWidth && `${cardLayout.contentWidth}px`,
          "--variant-gap": cardLayout?.variantGap && `${cardLayout.variantGap}px`,
        } as CSSProperties
      }
    >
      <div className={styles.media}>
        <Image
          src={image.src}
          alt=""
          fill
          sizes="210px"
          unoptimized={image.src.endsWith(".svg")}
          className="object-contain"
        />
        {product.badge ? <span className={styles.badge}>{product.badge}</span> : null}
      </div>
      <div className={styles.content}>
        <h3 className={styles.name}>{product.name}</h3>
        {product.description ? (
          <p className={styles.description}>
            {product.description}
            {product.learnMoreUrl ? (
              <a
                href={product.learnMoreUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`Learn more about ${product.name}`}
                className={styles.learnMore}
              >
                Learn More
              </a>
            ) : null}
          </p>
        ) : null}
        {product.variants ? (
          <VariantPicker
            productName={product.name}
            variants={product.variants}
            selectedId={isSelected || hasPickedVariant ? variantId : undefined}
            onSelect={(id) =>
              dispatch({ type: "variantSelected", productId: product.id, variantId: id })
            }
          />
        ) : null}
        <div className={styles.footer}>
          <QuantityStepper
            variant="card"
            label={product.name}
            quantity={activeQuantity(state, product)}
            {...quantityLimits(product)}
            onChange={(quantity) =>
              dispatch({ type: "quantityChanged", product, variantId, quantity })
            }
          />
          <Price
            variant="card"
            {...product.price}
            suffix={product.billing === "monthly" ? "/mo" : undefined}
          />
        </div>
      </div>
    </article>
  );
}
