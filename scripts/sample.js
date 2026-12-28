import fs from "node:fs/promises";
import { generatePdf } from "../lib/pdf/quotation.js";
import { priceItems, calculateTotals } from "../lib/services/pricing.js";
import { demoProducts } from "../lib/services/demo-catalog.js";
const now = new Date(),
  items = priceItems(
    [
      {
        productSlug: "penja-white-pepper",
        variantId: "demo-100g",
        quantity: 2,
      },
      { productSlug: "chili-pepper-oil", variantId: "demo-150ml", quantity: 1 },
    ],
    demoProducts,
    true,
  );
const q = {
  reference: "CLG-" + now.getUTCFullYear() + "-000001",
  createdAt: now,
  demo: true,
  business: { phone: "+1 240-353-0958" },
  customer: { name: "Sample Customer", email: "sample@example.com", phone: "" },
  deliveryAddress: {
    street: "100 Example Street",
    unit: "Suite 2",
    city: "Example City",
    state: "MD",
    zip: "00000",
    instructions: "",
  },
  items,
  ...calculateTotals(items),
  preferredPaymentMethod: "",
  customerComments: "",
};
await fs.mkdir("docs", { recursive: true });
await fs.writeFile(
  "docs/Claire_Leader_Sample_Quotation.pdf",
  await generatePdf(q, { demoQr: true }),
);
console.log("Generated sample PDF");
