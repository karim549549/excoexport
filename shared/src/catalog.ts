import { z } from "zod";

/** All amounts are in cents, so totals never pick up floating point errors. */
const CentsSchema = z.number().int().min(0);

export const PriceSchema = z.object({
  current: CentsSchema,
  compareAt: CentsSchema.optional(),
});
export type Price = z.infer<typeof PriceSchema>;

export const ImageAssetSchema = z.object({
  src: z.string().min(1),
  width: z.number().positive(),
  height: z.number().positive(),
});

export const StepSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  icon: ImageAssetSchema.extend({
    phoneScale: z.number().positive(),
    bleed: z.number().optional().describe("How far the drawing reaches past its box, in pixels"),
  }),
});
export type Step = z.infer<typeof StepSchema>;
export type StepId = Step["id"];

export const CategorySchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  phoneTitle: z.string().optional(),
  lineGap: z.number().optional().describe("Pixels between two lines"),
  priceAlign: z.literal("top").optional(),
});
export type Category = z.infer<typeof CategorySchema>;

export const VariantSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  swatch: ImageAssetSchema,
  chipWidth: z.number().optional(),
  labelWidth: z.number().optional(),
});
export type Variant = z.infer<typeof VariantSchema>;

/** The parts of a product that only change how it looks. */
export const ProductPresentationSchema = z.object({
  image: ImageAssetSchema,
  description: z
    .string()
    .optional()
    .describe("Spaces and line breaks are kept, so the link after it sits where the design has it"),
  learnMoreUrl: z.url().optional(),
  badge: z.string().optional(),
  brandedName: z
    .object({ plain: z.string(), accent: z.string() })
    .optional()
    .describe("Two-colour name, used by the plan in the review panel"),
  thumbnail: z
    .object({
      scale: z.number().optional(),
      height: z.number().optional(),
      priceWidth: z.number().optional(),
    })
    .optional()
    .describe("Sizes of its line in the review panel, in pixels"),
  cardLayout: z
    .object({
      gap: z.number().optional(),
      badgeWidth: z.number().optional(),
      contentWidth: z.number().optional(),
      variantGap: z.number().optional(),
    })
    .optional()
    .describe("Spacing that differs from card to card in the design, in pixels"),
});
export type ProductPresentation = z.infer<typeof ProductPresentationSchema>;

export const ProductSchema = ProductPresentationSchema.extend({
  id: z.string().min(1),
  stepId: z.string().min(1),
  categoryId: z.string().min(1),
  name: z.string().min(1),
  billing: z.enum(["once", "monthly"]),
  price: PriceSchema.describe("Shown on the product card"),
  bundlePrice: PriceSchema.optional().describe(
    "Unit price inside the bundle, when the review panel charges less than the card shows",
  ),
  limits: z.object({ min: z.number().int().min(0), max: z.number().int().min(1) }).optional(),
  variants: z.array(VariantSchema).optional(),
});
export type Product = z.infer<typeof ProductSchema>;

export const MAX_QUANTITY = 99;

/** A quantity for each `productId`, or `productId:variantId` when the product has variants. */
export const QuantitiesSchema = z
  .record(z.string().min(1).max(100), z.number().int().min(0).max(MAX_QUANTITY))
  .refine((quantities) => Object.keys(quantities).length <= 200, "Too many products");
export type Quantities = z.infer<typeof QuantitiesSchema>;
export type LineKey = keyof Quantities;

export const BundleStateSchema = z
  .object({
    openStepId: z.string().max(100).nullable(),
    activeVariants: z
      .record(z.string().min(1).max(100), z.string().max(100))
      .describe("The colour each card shows, by product id"),
    quantities: QuantitiesSchema,
  })
  .meta({ id: "BundleState" });
export type BundleState = z.infer<typeof BundleStateSchema>;

export const CatalogSchema = z
  .object({
    steps: z.array(StepSchema).min(1),
    categories: z.array(CategorySchema).min(1),
    products: z.array(ProductSchema).min(1),
    shipping: z.object({ label: z.string(), price: PriceSchema }),
    financing: z.object({ monthlyShareOfTotal: z.number().min(0) }),
    initialState: BundleStateSchema.describe("The bundle a first visit starts with"),
  })
  .meta({ id: "Catalog" });
export type Catalog = z.infer<typeof CatalogSchema>;
