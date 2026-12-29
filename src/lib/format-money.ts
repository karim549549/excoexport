const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function formatMoney(cents: number): string {
  return dollars.format(cents / 100);
}

export function formatPrice(cents: number, suffix = ""): string {
  return cents === 0 ? "FREE" : `${formatMoney(cents)}${suffix}`;
}
