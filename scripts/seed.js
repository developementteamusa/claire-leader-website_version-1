import { config } from "../lib/services/config.js";
import { connect } from "../lib/database/connect.js";
import {
  Product,
  Quotation,
  BusinessSettings,
  EmailLog,
  Counter,
  RateLimit,
} from "../models/index.js";
import { demoProducts } from "../lib/services/demo-catalog.js";
import mongoose from "mongoose";
const c = await config();
if (c.demo)
  throw Error(
    "Set APP_MODE=production and a real test or production Mongo URI. The seed inserts inactive unapproved records only.",
  );
try {
  await connect(c.mongodbUri);
  for (const model of [
    Product,
    Quotation,
    BusinessSettings,
    EmailLog,
    Counter,
    RateLimit,
  ])
    await model.createIndexes();
  for (const p of demoProducts) {
    await Product.updateOne(
      { slug: p.slug },
      {
        $setOnInsert: {
          ...p,
          isActive: false,
          variants: [
            {
              id: "unconfirmed",
              size: "Size to be confirmed",
              priceCents: null,
              available: false,
              approved: false,
            },
          ],
        },
      },
      { upsert: true },
    );
  }
  await BusinessSettings.updateOne(
    { key: "default" },
    {
      $setOnInsert: {
        key: "default",
        business: { name: "Claire Leader Global Group" },
        payment: { requiresConfirmation: true },
        delivery: { feeCents: null, taxCents: null },
      },
    },
    { upsert: true },
  );
  console.log(
    "Indexes and inactive product placeholders created. Approve actual variants before launch.",
  );
} finally {
  await mongoose.disconnect();
}
