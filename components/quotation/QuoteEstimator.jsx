"use client";
import { useState, useRef } from "react";
import Image from "next/image";
import {
  ShoppingBag,
  Trash2,
  Download,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { QuantitySelector } from "@/components/products/ProductCard";
import { money } from "@/lib/services/pricing";
export default function QuoteEstimator({
  items,
  totals,
  count,
  demo,
  onChange,
  onClear,
}) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    street: "",
    unit: "",
    city: "",
    state: "",
    zip: "",
    instructions: "",
    comments: "",
    payment: "",
    accepted: false,
    website: "",
  });
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [result, setResult] = useState(null),
    [expanded, setExpanded] = useState(false);
  const key = useRef(null);
  const previous = useRef("");
  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setResult(null);
  };
  const valid =
    items.length > 0 &&
    form.name.trim().length >= 2 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) &&
    form.street.trim().length >= 3 &&
    form.city.trim().length >= 2 &&
    form.state &&
    /^\d{5}(-\d{4})?$/.test(form.zip) &&
    form.accepted;
  const field = (label, k, props = {}) => (
    <label className="field" key={k}>
      {label}
      {props.required && <span aria-hidden="true"> *</span>}
      <input
        {...props}
        value={form[k]}
        onChange={(e) => set(k, e.target.value)}
      />
    </label>
  );
  async function submit(e) {
    e.preventDefault();
    if (!valid || busy) return;
    setBusy(true);
    setError("");
    setResult(null);
    const payload = {
      customer: { name: form.name, email: form.email, phone: form.phone },
      deliveryAddress: {
        street: form.street,
        unit: form.unit,
        city: form.city,
        state: form.state,
        zip: form.zip,
        instructions: form.instructions,
      },
      items: items.map(({ productSlug, variantId, quantity }) => ({
        productSlug,
        variantId,
        quantity,
      })),
      preferredPaymentMethod: form.payment,
      customerComments: form.comments,
      accepted: true,
      website: form.website,
    };
    const fingerprint = JSON.stringify(payload);
    if (fingerprint !== previous.current || !key.current) {
      key.current = crypto.randomUUID();
      previous.current = fingerprint;
    }
    try {
      const response = await fetch("/api/quotations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": key.current,
        },
        body: fingerprint,
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Unable to generate quote.");
      setResult(data);
      const a = document.createElement("a");
      a.href = data.downloadUrl;
      a.download = data.reference + ".pdf";
      document.body.append(a);
      a.click();
      a.remove();
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <aside className="quote-panel" id="quote" aria-label="Quote estimator">
      <div className="quote-head">
        <div>
          <p className="eyebrow">YOUR SELECTION</p>
          <h2>Quote estimator</h2>
        </div>
        <span className="quote-count">
          <ShoppingBag size={17} />
          {count}
        </span>
      </div>
      {items.length === 0 ? (
        <div className="empty-quote">
          <ShoppingBag size={27} />
          <h3>Your quote is empty</h3>
          <p>Add products to create a personalized estimate.</p>
        </div>
      ) : (
        <div className="quote-items">
          {items.map((i) => (
            <div className="quote-item" key={i.productSlug + ":" + i.variantId}>
              <Image src={i.image} width={52} height={65} alt="" />
              <div className="quote-item-info">
                <strong>{i.name}</strong>
                <small>
                  {i.size} · {money(i.unitPriceCents)} each
                </small>
                <QuantitySelector
                  value={i.quantity}
                  onChange={(n) => onChange(i, n)}
                  label={i.name + " selected quantity"}
                />
              </div>
              <div className="line-amount">
                <strong>{money(i.unitPriceCents * i.quantity)}</strong>
                <button
                  aria-label={"Remove " + i.name}
                  onClick={() => onChange(i, 0)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
          <button type="button" className="clear-link" onClick={onClear}>
            Clear selection
          </button>
        </div>
      )}
      <div className="totals" aria-live="polite">
        <div>
          <span>Product subtotal</span>
          <strong>{money(totals.subtotalCents)}</strong>
        </div>
        <div>
          <span>Delivery</span>
          <span>
            {totals.deliveryFeeCents === null
              ? "To be confirmed"
              : money(totals.deliveryFeeCents)}
          </span>
        </div>
        <div>
          <span>Taxes</span>
          <span>
            {totals.taxCents === null
              ? "To be confirmed"
              : money(totals.taxCents)}
          </span>
        </div>
        <div className="total-main">
          <span>
            {totals.totalEstimateCents === null
              ? "Estimated subtotal"
              : "Total estimate"}
          </span>
          <strong>
            {money(totals.totalEstimateCents ?? totals.subtotalCents)}
          </strong>
        </div>
      </div>
      <p className="estimate-note">
        Estimate only. Final price and delivery will be confirmed before
        payment.
      </p>
      {!expanded ? (
        <button
          className="button quote-next"
          disabled={!items.length}
          onClick={() => setExpanded(true)}
        >
          Continue to details <ArrowRight size={18} />
        </button>
      ) : (
        <form onSubmit={submit} className="customer-form">
          <h3>Contact &amp; delivery</h3>
          {demo && (
            <p className="small-note">Use fictional details in this demo.</p>
          )}
          {field("Full name", "name", {
            required: true,
            maxLength: 100,
            autoComplete: "name",
            placeholder: "Your name",
          })}
          {field("Email address", "email", {
            required: true,
            type: "email",
            maxLength: 254,
            autoComplete: "email",
            placeholder: "you@example.com",
          })}
          {field("Phone (optional)", "phone", {
            type: "tel",
            maxLength: 30,
            autoComplete: "tel",
          })}
          {field("Street address", "street", {
            required: true,
            maxLength: 150,
            autoComplete: "address-line1",
          })}
          {field("Apartment / unit (optional)", "unit", {
            maxLength: 40,
            autoComplete: "address-line2",
          })}
          {field("City", "city", {
            required: true,
            maxLength: 80,
            autoComplete: "address-level2",
          })}
          <div className="form-row">
            <label className="field">
              State *
              <select
                required
                value={form.state}
                onChange={(e) => set("state", e.target.value)}
                autoComplete="address-level1"
              >
                <option value="">Select</option>
                {"AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY"
                  .split(" ")
                  .map((s) => (
                    <option key={s}>{s}</option>
                  ))}
              </select>
            </label>
            {field("ZIP code", "zip", {
              required: true,
              pattern: "[0-9]{5}(-[0-9]{4})?",
              maxLength: 10,
              autoComplete: "postal-code",
              inputMode: "numeric",
            })}
          </div>
          <label className="field">
            Delivery instructions (optional)
            <textarea
              value={form.instructions}
              onChange={(e) => set("instructions", e.target.value)}
              maxLength={300}
              rows={2}
            />
          </label>
          <label className="field">
            Additional comments (optional)
            <textarea
              value={form.comments}
              onChange={(e) => set("comments", e.target.value)}
              maxLength={500}
              rows={2}
            />
          </label>
          <label className="field">
            Preferred payment (optional)
            <select
              value={form.payment}
              onChange={(e) => set("payment", e.target.value)}
            >
              <option value="">Select later</option>
              <option>Zelle</option>
              <option>Cash App</option>
            </select>
          </label>
          <div className="honeypot" aria-hidden="true">
            <label>
              Leave blank
              <input
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={(e) => set("website", e.target.value)}
              />
            </label>
          </div>
          <label className="consent">
            <input
              type="checkbox"
              required
              checked={form.accepted}
              onChange={(e) => set("accepted", e.target.checked)}
            />
            <span>
              I accept the <a href="#terms">quotation terms</a> and{" "}
              <a href="#privacy">privacy policy</a>.
            </span>
          </label>
          <button
            className="button quote-next"
            disabled={!valid || busy}
            type="submit"
          >
            <Download size={18} />
            {busy ? "Generating quotation…" : "Generate & Download PDF Quote"}
          </button>
          {error && (
            <div role="alert" className="error-message">
              <AlertCircle size={18} />
              {error}
            </div>
          )}
        </form>
      )}
      {result && (
        <div className="success-message" role="status">
          <CheckCircle2 size={21} />
          <div>
            <strong>Quotation created</strong>
            <p>{result.reference}</p>
            <p>
              {result.demo
                ? "Demo: email not sent."
                : result.customerEmailStatus === "SENT"
                  ? "Customer email accepted by SES."
                  : "Email not confirmed; download your PDF below."}
            </p>
            <a href={result.downloadUrl} download>
              Download quotation again
            </a>
          </div>
        </div>
      )}
      <div className="secure-note">
        <ShieldCheck size={15} /> No payment required to request a quote.
      </div>
    </aside>
  );
}
