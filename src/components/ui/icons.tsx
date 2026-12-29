export function MinusIcon() {
  return (
    <svg width="8" height="1.6" viewBox="0 0 8 1.6" fill="currentColor" aria-hidden>
      <rect width="8" height="1.6" rx="0.75" />
    </svg>
  );
}

export function PlusIcon() {
  return (
    <svg width="8" height="8" viewBox="0 0 8 8" fill="currentColor" aria-hidden>
      <rect y="3.33" width="8" height="1.33" rx="0.67" />
      <rect x="3.33" width="1.33" height="8" rx="0.67" />
    </svg>
  );
}

export function CaretIcon({ direction }: { direction: "up" | "down" }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden>
      <path
        transform={direction === "up" ? "rotate(180 6 6)" : undefined}
        d="M6.407 9.43a.5.5 0 0 1-.814 0L1.565 3.79A.5.5 0 0 1 1.972 3h8.056a.5.5 0 0 1 .407.79L6.407 9.43Z"
      />
    </svg>
  );
}
