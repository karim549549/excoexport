import type { BundleState, Catalog } from "@bundle-builder/shared/catalog";
import { bundleTotals, type ReviewGroup, reviewGroups } from "@bundle-builder/shared/pricing";
import type { CSSProperties, Dispatch } from "react";
import type { BundleAction } from "../model/bundle-reducer";
import { OrderSummary } from "./order-summary";
import { PlanLine, ProductLine, ShippingLine } from "./review-line";
import styles from "./review-panel.module.css";

type ReviewPanelProps = {
  catalog: Catalog;
  state: BundleState;
  dispatch: Dispatch<BundleAction>;
};

export function ReviewPanel({ catalog, state, dispatch }: ReviewPanelProps) {
  const groups = reviewGroups(catalog, state.quantities);

  return (
    <section aria-labelledby="review-title" className={styles.panel}>
      <p className={styles.label}>Review</p>
      <div className={styles.body}>
        <div className={styles.system}>
          <h2 id="review-title" className={styles.title}>
            Your security system
          </h2>
          <p className={styles.intro}>
            Review your personalized protection system designed to keep what matters most safe.
          </p>
          {groups.map((group) => (
            <div key={group.id} className={styles.group}>
              <GroupTitle group={group} />
              <ul
                className={styles.lines}
                style={{ "--line-gap": group.lineGap && `${group.lineGap}px` } as CSSProperties}
              >
                {group.lines.map((line) => (
                  <li key={line.key}>
                    {line.product.brandedName ? (
                      <PlanLine line={line} brandedName={line.product.brandedName} />
                    ) : (
                      <ProductLine line={line} priceAlign={group.priceAlign} dispatch={dispatch} />
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className={styles.group}>
            <ShippingLine {...catalog.shipping} />
          </div>
        </div>
        <OrderSummary totals={bundleTotals(catalog, groups)} state={state} />
      </div>
    </section>
  );
}

function GroupTitle({ group }: { group: ReviewGroup }) {
  if (!group.phoneTitle) return <h3 className={styles.groupTitle}>{group.title}</h3>;
  return (
    <h3 className={styles.groupTitle}>
      <span className="tablet:hidden">{group.phoneTitle}</span>
      <span className="hidden tablet:inline">{group.title}</span>
    </h3>
  );
}
