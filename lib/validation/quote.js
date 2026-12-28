import { z } from "zod";
const str = (n) => z.string().trim().max(n);
const optional = (n) => str(n).optional().default("");
const states =
  "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(
    " ",
  );
export const quoteSchema = z.strictObject({
  customer: z.strictObject({
    name: str(100).min(2),
    email: z.email().max(254),
    phone: optional(30),
  }),
  deliveryAddress: z.strictObject({
    street: str(150).min(3),
    unit: optional(40),
    city: str(80).min(2),
    state: z.enum(states),
    zip: z.string().regex(/^\d{5}(-\d{4})?$/),
    instructions: optional(300),
  }),
  items: z
    .array(
      z.strictObject({
        productSlug: str(80).regex(/^[a-z0-9-]+$/),
        variantId: str(80).regex(/^[a-z0-9-]+$/),
        quantity: z.number().int().min(1).max(99),
      }),
    )
    .min(1)
    .max(20),
  preferredPaymentMethod: z
    .enum(["", "Zelle", "Cash App"])
    .optional()
    .default(""),
  customerComments: optional(500),
  accepted: z.literal(true),
  website: z.string().max(0).optional().default(""),
});
export const idempotencySchema = z.uuid();
