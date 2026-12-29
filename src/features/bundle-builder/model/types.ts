/** All amounts are in cents, so totals never pick up floating point errors. */
export type Price = {
  current: number;
  compareAt?: number;
};

export type ImageAsset = {
  src: string;
  width: number;
  height: number;
};

export type StepId = string;

export type Step = {
  id: StepId;
  title: string;
  /** `bleed` is how far the drawing reaches past its box, in pixels. */
  icon: ImageAsset & { phoneScale: number; bleed?: number };
};

export type Category = {
  id: string;
  title: string;
  phoneTitle?: string;
  /** Pixels between two lines. */
  lineGap?: number;
  priceAlign?: "top";
};

export type Variant = {
  id: string;
  label: string;
  swatch: ImageAsset;
  chipWidth?: number;
};

export type Product = {
  id: string;
  stepId: StepId;
  categoryId: string;
  name: string;
  /** Two-colour name, used by the plan in the review panel. */
  brandedName?: { plain: string; accent: string };
  /** Spaces and line breaks are kept, so the link after it sits where the design has it. */
  description?: string;
  learnMoreUrl?: string;
  badge?: string;
  billing: "once" | "monthly";
  image: ImageAsset;
  thumbnail?: { scale?: number; height?: number };
  /** Spacing that differs from card to card in the design, in pixels. */
  cardLayout?: { gap?: number; contentWidth?: number; variantGap?: number };
  /** Shown on the product card. */
  price: Price;
  /** Unit price inside the bundle, when the review panel charges less than the card shows. */
  bundlePrice?: Price;
  variants?: Variant[];
  limits?: { min: number; max: number };
};

/** `productId`, or `productId:variantId` when the product has variants. */
export type LineKey = string;

export type BundleState = {
  openStepId: StepId | null;
  activeVariants: Record<string, string>;
  quantities: Record<LineKey, number>;
};

export type Catalog = {
  steps: Step[];
  categories: Category[];
  products: Product[];
  shipping: { label: string; price: Price };
  financing: { monthlyShareOfTotal: number };
  initialState: BundleState;
};
