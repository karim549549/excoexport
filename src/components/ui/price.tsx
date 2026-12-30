import { formatPrice } from "@/lib/format-money";
import { classNames } from "@/lib/class-names";
import styles from "./price.module.css";

type PriceProps = {
  current: number;
  compareAt?: number;
  suffix?: string;
  variant: "card" | "review";
};

export function Price({ current, compareAt, suffix, variant }: PriceProps) {
  return (
    <div className={classNames(styles.price, styles[variant])}>
      {compareAt === undefined ? null : (
        <s className={styles.compareAt}>
          <span className="sr-only">Was </span>
          {formatPrice(compareAt, suffix)}
        </s>
      )}
      <span className={classNames(styles.current, current === 0 && styles.free)}>{formatPrice(current, suffix)}</span>
    </div>
  );
}
