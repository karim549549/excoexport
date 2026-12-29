import type { ComponentProps } from "react";
import { classNames } from "@/lib/class-names";
import styles from "./button.module.css";

type ButtonProps = ComponentProps<"button"> & { variant: "primary" | "outline" };

export function Button({ variant, className, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={classNames(styles.button, styles[variant], className)}
      {...props}
    />
  );
}
