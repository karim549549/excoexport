import { z } from "zod";
import { BundleStateSchema, QuantitiesSchema } from "./catalog.js";

export const SavedBundleSchema = z
  .object({ id: z.uuid(), state: BundleStateSchema })
  .meta({ id: "SavedBundle" });
export type SavedBundle = z.infer<typeof SavedBundleSchema>;

export const CheckoutSchema = z.object({ quantities: QuantitiesSchema }).meta({ id: "Checkout" });
export type Checkout = z.infer<typeof CheckoutSchema>;

export const OrderSchema = z
  .object({
    id: z.uuid(),
    total: z.number().int().min(0).describe("In cents, calculated by the server"),
    savings: z.number().int().min(0).describe("In cents"),
    lines: z.array(
      z.object({
        name: z.string(),
        quantity: z.number().int().positive(),
        total: z.number().int().min(0).describe("In cents, for the whole line"),
      }),
    ),
  })
  .meta({ id: "Order" });
export type Order = z.infer<typeof OrderSchema>;
