import mongoose from "mongoose";
const { Schema } = mongoose;
const productSchema = new Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    sku: { type: String, required: true },
    category: String,
    description: String,
    origin: String,
    images: [String],
    variants: [
      {
        id: String,
        size: String,
        priceCents: Number,
        available: Boolean,
        approved: Boolean,
        _id: false,
      },
    ],
    isActive: { type: Boolean, default: false },
  },
  { timestamps: true, collection: "products" },
);
const quoteSchema = new Schema(
  {
    reference: { type: String, unique: true, required: true },
    customer: Schema.Types.Mixed,
    deliveryAddress: Schema.Types.Mixed,
    items: [Schema.Types.Mixed],
    subtotalCents: Number,
    deliveryFeeCents: Number,
    taxCents: Number,
    totalEstimateCents: Number,
    preferredPaymentMethod: String,
    customerComments: String,
    quotationStatus: String,
    pdfStatus: String,
    customerEmailStatus: String,
    businessEmailStatus: String,
    idempotencyKey: { type: String, unique: true, required: true },
    requestHash: String,
    pdf: Buffer,
    business: Schema.Types.Mixed,
    demo: Boolean,
    expiresAt: { type: Date, index: { expireAfterSeconds: 0 } },
  },
  { timestamps: true, collection: "quotations" },
);
const settingsSchema = new Schema(
  {
    key: { type: String, unique: true },
    business: Schema.Types.Mixed,
    payment: Schema.Types.Mixed,
    delivery: Schema.Types.Mixed,
    terms: String,
  },
  { timestamps: true, collection: "business_settings" },
);
const emailSchema = new Schema(
  {
    reference: String,
    recipientType: String,
    status: String,
    providerMessageId: String,
    sanitizedError: String,
    expiresAt: { type: Date, index: { expireAfterSeconds: 0 } },
  },
  { timestamps: true, collection: "email_logs" },
);
const counterSchema = new Schema(
  { _id: String, seq: Number },
  { collection: "counters" },
);
const rateSchema = new Schema(
  {
    _id: String,
    count: Number,
    expiresAt: { type: Date, index: { expireAfterSeconds: 0 } },
  },
  { collection: "quote_rate_limits" },
);
const model = (n, s) => mongoose.models[n] || mongoose.model(n, s);
export const Product = model("Product", productSchema),
  Quotation = model("Quotation", quoteSchema),
  BusinessSettings = model("BusinessSettings", settingsSchema),
  EmailLog = model("EmailLog", emailSchema),
  Counter = model("Counter", counterSchema),
  RateLimit = model("RateLimit", rateSchema);
