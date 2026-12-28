import { demoProducts } from "./demo-catalog.js";
import { connect } from "../database/connect.js";
import { Product } from "../../models/index.js";
export async function getCatalog(c) {
  let products = demoProducts;
  if (!c.demo) {
    await connect(c.mongodbUri);
    products = await Product.find({ isActive: true }).sort({ name: 1 }).lean();
  }
  const safeProducts = products
    .map((p) => ({
      name: p.name,
      slug: p.slug,
      sku: p.sku,
      description: p.description,
      origin: p.origin,
      category: p.category,
      isActive: p.isActive,
      images: p.images.filter(
        (x) =>
          /^\/images\/[a-z0-9/.-]+\.(webp|png|jpg|avif)$/i.test(x) &&
          !x.includes(".."),
      ),
      variants: p.variants.map((v) => ({
        id: v.id,
        size: v.size,
        priceCents: c.demo || v.approved ? v.priceCents : null,
        available: !!v.available,
        approved: !!v.approved,
      })),
    }))
    .filter((p) => p.images.length);
  return {
    products: safeProducts,
    demo: c.demo,
    deliveryFeeCents: c.deliveryFeeCents,
    taxCents: c.taxCents,
  };
}
