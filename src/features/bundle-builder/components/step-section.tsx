import Image from "next/image";
import type { CSSProperties, ReactNode, Ref } from "react";
import { Button } from "@/components/ui/button";
import { CaretIcon } from "@/components/ui/icons";
import { classNames } from "@/lib/class-names";
import type { Step } from "@bundle-builder/shared/catalog";
import styles from "./step-section.module.css";

type StepSectionProps = {
  step: Step;
  position: string;
  selectedCount: number;
  isOpen: boolean;
  nextTitle?: string;
  headerRef: Ref<HTMLButtonElement>;
  onToggle: () => void;
  onNext: () => void;
  children: ReactNode;
};

export function StepSection({
  step,
  position,
  selectedCount,
  isOpen,
  nextTitle,
  headerRef,
  onToggle,
  onNext,
  children,
}: StepSectionProps) {
  const headerId = `step-${step.id}`;
  const contentId = `${headerId}-content`;

  return (
    <section className={classNames(styles.step, isOpen && styles.open)}>
      <p className={styles.position}>{position}</p>
      <div className={styles.body}>
        <h2>
          <button
            ref={headerRef}
            id={headerId}
            type="button"
            aria-expanded={isOpen}
            aria-controls={contentId}
            className={styles.header}
            onClick={onToggle}
          >
            <span
              className={styles.icon}
              style={
                {
                  "--icon-width": `${step.icon.width}px`,
                  "--icon-height": `${step.icon.height}px`,
                  "--icon-bleed": `${step.icon.bleed ?? 0}px`,
                  "--phone-scale": step.icon.phoneScale,
                } as CSSProperties
              }
            >
              <Image src={step.icon.src} alt="" width={26} height={26} unoptimized />
            </span>
            <span className={styles.title}>{step.title}</span>
            <span className={styles.selected}>{selectedCount} selected</span>
            <span className={styles.caret}>
              <CaretIcon direction={isOpen ? "up" : "down"} />
            </span>
          </button>
        </h2>
        <div id={contentId} role="region" aria-labelledby={headerId} hidden={!isOpen}>
          <div className={styles.cards}>{children}</div>
          {nextTitle ? (
            <Button variant="outline" className={styles.next} onClick={onNext}>
              Next: {nextTitle}
            </Button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
