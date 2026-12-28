import Storefront from "@/components/landing/Storefront";
import { getCatalog } from "@/lib/services/catalog";
import { config } from "@/lib/services/config";
export const dynamic = "force-dynamic";
export default async function Page() {
  let catalog = {
    products: [],
    demo: false,
    error: "The product catalog is temporarily unavailable. Please contact us.",
  };
  let business = { phone: null, email: null, whatsapp: null };
  try {
    const c = await config();
    catalog = await getCatalog(c);
    business = {
      phone: c.business.phone,
      email: c.business.publicEmail,
      whatsapp: c.business.whatsapp,
      showGiftConcept: c.business.showGiftConcept,
    };
  } catch (e) {
    console.error("Catalog unavailable", e.name);
  }
  return <Storefront initialCatalog={catalog} business={business} />;
}
