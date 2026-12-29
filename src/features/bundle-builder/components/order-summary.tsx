"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/format-money";
import { saveBundle } from "../model/saved-bundle";
import type { Totals } from "../model/selectors";
import type { BundleState } from "../model/types";
import { CheckoutDialog } from "./checkout-dialog";
import styles from "./order-summary.module.css";

type OrderSummaryProps = { totals: Totals; state: BundleState };

type SaveResult = { state: BundleState; message: string };

export function OrderSummary({ totals, state }: OrderSummaryProps) {
  const checkoutDialog = useRef<HTMLDialogElement>(null);
  const [saveResult, setSaveResult] = useState<SaveResult>();
  // Any later change makes the saved copy out of date, so the message goes away with it.
  const saveMessage = saveResult?.state === state ? saveResult.message : undefined;

  function save() {
    const message = saveBundle(state) ? "Your system is saved" : "Your browser blocked saving";
    setSaveResult({ state, message });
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
      <Button variant="primary" onClick={() => checkoutDialog.current?.showModal()}>
        Checkout
      </Button>
      <button type="button" className={styles.save} onClick={save}>
        <span aria-live="polite">{saveMessage ?? "Save my system for later"}</span>
      </button>
      <CheckoutDialog ref={checkoutDialog} total={totals.current} />
    </div>
  );
}
