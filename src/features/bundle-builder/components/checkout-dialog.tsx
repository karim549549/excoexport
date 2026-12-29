import type { Ref } from "react";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/format-money";
import styles from "./checkout-dialog.module.css";

type CheckoutDialogProps = { ref: Ref<HTMLDialogElement>; total: number; orderId?: string };

export function CheckoutDialog({ ref, total, orderId }: CheckoutDialogProps) {
  return (
    <dialog ref={ref} aria-labelledby="checkout-title" className={styles.dialog}>
      <form method="dialog" className={styles.content}>
        <h2 id="checkout-title" className={styles.title}>
          Your system is ready
        </h2>
        <p>Your total is {formatMoney(total)}. This is a demo, so nothing will be charged.</p>
        {orderId ? <p>Order number: {orderId.slice(0, 8).toUpperCase()}</p> : null}
        <Button variant="primary" type="submit">
          Back to my system
        </Button>
      </form>
    </dialog>
  );
}
