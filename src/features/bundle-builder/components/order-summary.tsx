"use client";

import type { Order } from "@bundle-builder/shared/api";
import type { BundleState } from "@bundle-builder/shared/catalog";
import type { Totals } from "@bundle-builder/shared/pricing";
import Image from "next/image";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/format-money";
import { sendBundle, sendOrder } from "../api/bundle-api";
import { readBundleId, storeBundle, storeBundleId } from "../model/saved-bundle";
import { CheckoutDialog } from "./checkout-dialog";
import styles from "./order-summary.module.css";

type OrderSummaryProps = { totals: Totals; state: BundleState };

type SaveResult = { state: BundleState; message: string };
type PlacedOrder = { state: BundleState; order: Order };

export function OrderSummary({ totals, state }: OrderSummaryProps) {
  const checkoutDialog = useRef<HTMLDialogElement>(null);
  const [saveResult, setSaveResult] = useState<SaveResult>();
  const [placed, setPlaced] = useState<PlacedOrder>();
  // Any later change makes the saved copy out of date, so the message goes away with it.
  const saveMessage = saveResult?.state === state ? saveResult.message : undefined;

  const order = placed?.state === state ? placed.order : undefined;

  async function save() {
    const message = storeBundle(state) ? "Your system is saved" : "Your browser blocked saving";
    setSaveResult({ state, message });
    const saved = await sendBundle(state, readBundleId());
    if (saved) storeBundleId(saved.id);
  }

  async function checkout() {
    checkoutDialog.current?.showModal();
    if (order) return;
    const newOrder = await sendOrder(state.quantities);
    if (newOrder) setPlaced({ state, order: newOrder });
  }

  return (
    <div className={styles.summary}>
      <div className={styles.offer}>
        <div className={styles.guarantee}>
          <Image
            src="/images/satisfaction-badge.png"
            alt="100% Wyze satisfaction guarantee. Try worry-free for 30 days."
            width={131}
            height={131}
            className={styles.badge}
          />
          <div className={styles.returns}>
            <p className="font-semibold">30-day hassle-free returns</p>
            <p>If you’re not totally in love with the product, we will refund you 100%.</p>
          </div>
        </div>
        <div className={styles.amounts}>
          <p className={styles.financing}>as low as {formatMoney(totals.monthlyFinancing)}/mo</p>
          <p className={styles.total}>
            {totals.savings > 0 ? (
              <s className={styles.compareAt}>
                <span className="sr-only">Was </span>
                {formatMoney(totals.compareAt)}
              </s>
            ) : null}
            <strong aria-live="polite" className={styles.current}>
              {formatMoney(totals.current)}
            </strong>
          </p>
        </div>
      </div>
      {totals.savings > 0 ? (
        <p className={styles.savings}>
          Congrats! You’re saving {formatMoney(totals.savings)} on your security bundle!
        </p>
      ) : null}
      <Button variant="primary" onClick={checkout}>
        Checkout
      </Button>
      <button type="button" className={styles.save} onClick={save}>
        <span aria-live="polite">{saveMessage ?? "Save my system for later"}</span>
      </button>
      <CheckoutDialog ref={checkoutDialog} total={order?.total ?? totals.current} orderId={order?.id} />
    </div>
  );
}
