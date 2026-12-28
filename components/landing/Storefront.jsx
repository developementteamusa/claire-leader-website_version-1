"use client";
import { useEffect, useState, useMemo } from "react";
import Image from "next/image";
import {
  ArrowRight,
  CheckCircle2,
  Leaf,
  Truck,
  FileText,
  ShoppingBag,
  Mail,
  Phone,
  MessageCircle,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import Header, { Brand } from "@/components/layout/Header";
import HeroSection from "./HeroSection";
import ProductCard from "@/components/products/ProductCard";
import QuoteEstimator from "@/components/quotation/QuoteEstimator";
import { money, calculateTotals } from "@/lib/services/pricing";
const selectionKey = "claire-leader-selection-v1";
export default function Storefront({ initialCatalog, business }) {
  const { products, demo, deliveryFeeCents, taxCents, error } = initialCatalog;
  const [selection, setSelection] = useState({});
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(selectionKey) || "{}");
      if (saved && typeof saved === "object" && !Array.isArray(saved))
        setSelection(
          Object.fromEntries(
            Object.entries(saved).filter(
              ([k, v]) =>
                products.some((p) =>
                  p.variants.some(
                    (x) =>
                      p.slug + ":" + x.id === k &&
                      x.available &&
                      (demo || x.approved),
                  ),
                ) &&
                Number.isInteger(v) &&
                v > 0 &&
                v <= 99,
            ),
          ),
        );
    } catch {}
    setLoaded(true);
  }, [products, demo]);
  useEffect(() => {
    if (loaded)
      try {
        localStorage.setItem(selectionKey, JSON.stringify(selection));
      } catch {}
  }, [selection, loaded]);
  const items = useMemo(
    () =>
      products.flatMap((p) =>
        p.variants
          .filter(
            (v) =>
              selection[p.slug + ":" + v.id] &&
              v.available &&
              Number.isInteger(v.priceCents) &&
              (demo || v.approved),
          )
          .map((v) => ({
            productSlug: p.slug,
            variantId: v.id,
            name: p.name,
            size: v.size,
            quantity: selection[p.slug + ":" + v.id],
            unitPriceCents: v.priceCents,
            image: p.images[0],
          })),
      ),
    [products, selection, demo],
  );
  const total = calculateTotals(
    items,
    deliveryFeeCents ?? null,
    taxCents ?? null,
  );
  const count = items.reduce((n, i) => n + i.quantity, 0);
  const update = (slug, id, qty, add = false) =>
    setSelection((s) => {
      const k = slug + ":" + id;
      const n = { ...s };
      const value = Math.min(99, Math.max(0, add ? (s[k] || 0) + qty : qty));
      if (value) n[k] = value;
      else delete n[k];
      return n;
    });
  return (
    <>
      <a className="skip" href="#products">
        Skip to products
      </a>
      <Header count={count} />
      <main>
        <HeroSection />
        <div className="heritage-strip">
          <div>
            <Leaf size={20} /> African culinary heritage
          </div>
          <div>
            <FileText size={20} /> Personalized quotations
          </div>
          <div>
            <ShieldCheck size={20} /> Payment after confirmation
          </div>
        </div>
        <section className="section catalog-section" id="products">
          <div className="section-heading">
            <div>
              <p className="eyebrow">
                <span /> THE OUR HOME TASTE COLLECTION
              </p>
              <h2>
                Two essentials.
                <br /> <em>Endless flavor.</em>
              </h2>
            </div>
            <p>
              Bring distinctive flavor to everyday cooking with our curated
              selection of spices and chili oil.
            </p>
          </div>
          {demo && (
            <div className="demo-banner">
              <strong>Welcome to Claire Leader Storefront </strong> · Kindly view our product list, sizes and
              prices only. Use your client's contact details; no payments or emails
              are sent at this time.
            </div>
          )}
          {error && (
            <p className="demo-banner" role="status">
              {error}
            </p>
          )}
          <div className="shopping-grid">
            <div className="product-grid">
              {products.map((p) => (
                <ProductCard
                  key={p.slug}
                  product={p}
                  selected={selection}
                  demo={demo}
                  onAdd={(slug, id, n) => update(slug, id, n, true)}
                />
              ))}
            </div>
            <QuoteEstimator
              items={items}
              totals={total}
              count={count}
              demo={demo}
              onChange={(i, n) => update(i.productSlug, i.variantId, n)}
              onClear={() => setSelection({})}
            />
          </div>
        </section>
        <section className="lifestyle" id="about">
          <div className="lifestyle-photo">
            <Image
              src="/images/lifestyle/culinary-lifestyle.webp"
              alt="Jollof rice, grilled chicken, plantains and Claire Leader spices"
              fill
              sizes="(max-width:850px) 100vw, 50vw"
            />
          </div>
          <div className="lifestyle-copy">
            <p className="eyebrow">
              <span /> OUR HOME TASTE
            </p>
            <h2>
              Bring the taste of home to <em>every meal.</em>
            </h2>
            <p>
              From richly seasoned rice dishes and grilled meats to hearty soups
              and fresh vegetables, the simplest ingredients can transform your
              favorite meals.
            </p>
            <p>
              Claire Leader Global Group celebrates African culinary heritage
              and the flavors that connect people around the table.
            </p>
            <a className="text-link" href="#products">
              Discover the collection <ArrowRight size={17} />
            </a>
          </div>
        </section>
        {(demo || business.showGiftConcept) && (
          <section className="gift-concept">
            <div className="gift-photo">
              <Image
                src="/images/collections/luxury-gift-box.webp"
                alt="Concept packaging for a green and gold gift box with white pepper and chili pepper oil"
                fill
                sizes="(max-width:700px) 90vw, 450px"
              />
            </div>
            <div className="gift-copy">
              <p className="eyebrow">
                <span /> FUTURE COLLECTION CONCEPT
              </p>
              <h2>
                A taste worth <em>sharing.</em>
              </h2>
              <p>
                A preview of a possible future gift presentation inspired by the
                flavors of Our Home Taste.
              </p>
              <p className="concept-note">
                Concept only — not available for quotation or purchase.
              </p>
            </div>
          </section>
        )}
        <section className="section how">
          <div className="center-heading">
            <p className="eyebrow">
              <span /> SIMPLE FROM START TO FINISH
            </p>
            <h2>
              How it <em>works.</em>
            </h2>
          </div>
          <div className="steps">
            {[
              [
                ShoppingBag,
                "Select products",
                "Choose your favorites and quantities.",
              ],
              [
                FileText,
                "Create your quote",
                "Complete your contact and delivery details.",
              ],
              [
                Mail,
                "Receive your PDF",
                "Download your quotation and, when configured, receive it by email.",
              ],
              [
                Truck,
                "Confirm delivery",
                "We follow up to confirm availability, payment and delivery.",
              ],
            ].map(([Icon, title, desc], i) => (
              <div className="step" key={title}>
                <div className="step-icon">
                  <Icon size={25} />
                </div>
                <h3>{title}</h3>
                <p>{desc}</p>
                {i !== 3 && <ChevronRight className="step-arrow" size={20} />}
              </div>
            ))}
          </div>
        </section>
        <section id="contact" className="contact-section">
          <div>
            <p className="eyebrow">
              <span /> GET IN TOUCH
            </p>
            <h2>
              Good food starts
              <br /> with a <em>conversation.</em>
            </h2>
            <p>
              Questions about products or your quotation? We’re here to help.
            </p>
          </div>
          <div className="contact-links">
            {business.phone && (
              <a href={"tel:" + business.phone}>
                <Phone size={20} />
                <span>
                  Call us<strong>{business.phone}</strong>
                </span>
                <ArrowRight size={18} />
              </a>
            )}
            {business.whatsapp && (
              <a href={"https://wa.me/" + business.whatsapp.replace(/\D/g, "")}>
                <MessageCircle size={20} />
                <span>
                  WhatsApp<strong>Message us</strong>
                </span>
                <ArrowRight size={18} />
              </a>
            )}
            {business.email && (
              <a href={"mailto:" + business.email}>
                <Mail size={20} />
                <span>
                  Email<strong>{business.email}</strong>
                </span>
                <ArrowRight size={18} />
              </a>
            )}
            {!business.phone && !business.email && !business.whatsapp && (
              <p>
                Contact details will be published after business confirmation.
              </p>
            )}
            <a href="#quote" className="button gold">
              Request a Quote <ArrowRight size={18} />
            </a>
          </div>
        </section>
      </main>
      <footer className="footer">
        <div className="footer-main">
          <div>
            <Brand light />
            <p>The natural taste in our dishes.</p>
          </div>
          <div>
            <h3>Explore</h3>
            <a href="#products">Our Products</a>
            <a href="#quote">Quote Estimator</a>
            <a href="#about">Our Story</a>
          </div>
          <div>
            <h3>Payment after confirmation</h3>
            <p>Zelle · Cash App</p>
            <p>Never send funds before our confirmation.</p>
          </div>
          <div>
            <h3>Information</h3>
            <a href="#privacy">Privacy policy</a>
            <a href="#terms">Quotation terms</a>
          </div>
        </div>
        <div className="legal">
          <details id="privacy">
            <summary>Privacy policy</summary>
            <p>
              We collect contact, delivery and quotation details to prepare your
              quote and coordinate follow-up. We do not request financial
              credentials. Product selections may be stored in your browser.
              Contact the business to request access or deletion of personal
              information. Review this notice with the owner before public
              launch.
            </p>
          </details>
          <details id="terms">
            <summary>Quotation terms</summary>
            <p>
              This quotation is an estimate and does not constitute a confirmed
              order or payment receipt. Claire Leader Global Group will contact
              you to confirm product availability, delivery arrangements and the
              final payable amount before payment.
            </p>
          </details>
        </div>
        <div className="footer-bottom">
          © {new Date().getFullYear()} Claire Leader Global Group. All rights
          reserved. <span>Our Home Taste</span>
        </div>
      </footer>
      {count > 0 && (
        <a className="mobile-quote" href="#quote">
          <ShoppingBag size={18} /> View quote · {count} items{" "}
          <strong>{money(total.subtotalCents)}</strong>
          <ArrowRight size={17} />
        </a>
      )}
    </>
  );
}
