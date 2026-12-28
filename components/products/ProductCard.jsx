"use client";
import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Expand, Minus, Plus, X, ArrowRight, Check } from "lucide-react";
import { money } from "@/lib/services/pricing";
export function QuantitySelector({
  value,
  onChange,
  max = 99,
  label = "Quantity",
}) {
  return (
    <div className="qty" aria-label={label}>
      <button
        type="button"
        aria-label={"Decrease " + label}
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <Minus size={15} />
      </button>
      <output aria-live="polite">{value}</output>
      <button
        type="button"
        aria-label={"Increase " + label}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus size={15} />
      </button>
    </div>
  );
}
function Gallery({ images, name, onClose }) {
  const [index, setIndex] = useState(0);
  const dialog = useRef(null);
  useEffect(() => {
    dialog.current.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="gallery"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === dialog.current) onClose();
      }}
    >
      <div className="gallery-content">
        <button
          className="gallery-close"
          onClick={onClose}
          aria-label="Close gallery"
        >
          <X />
        </button>
        <Image
          src={images[index]}
          alt={name + " – product photograph " + (index + 1)}
          width={650}
          height={800}
          sizes="(max-width:700px) 90vw, 600px"
          style={{
            objectFit: "contain",
            maxHeight: "70vh",
            height: "auto",
            width: "auto",
            maxWidth: "100%",
          }}
        />
        {images.length > 1 && (
          <div className="gallery-thumbs">
            {images.map((img, i) => (
              <button
                key={img}
                aria-label={"View photograph " + (i + 1)}
                aria-pressed={i === index}
                onClick={() => setIndex(i)}
              >
                <Image src={img} alt="" width={64} height={70} />
              </button>
            ))}
          </div>
        )}
      </div>
    </dialog>
  );
}
export default function ProductCard({ product, selected, onAdd, demo }) {
  const [variant, setVariant] = useState(product.variants[0]?.id || "");
  const [quantity, setQuantity] = useState(1);
  const [gallery, setGallery] = useState(false);
  const v = product.variants.find((x) => x.id === variant);
  const canOrder = !!(
    v &&
    v.available &&
    Number.isInteger(v.priceCents) &&
    (demo || v.approved)
  );
  const existing = selected[product.slug + ":" + variant] || 0;
  return (
    <article className="product-card">
      <div className="product-photo">
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          sizes="(max-width:600px) 92vw, (max-width:1100px) 42vw, 340px"
        />
        <button
          type="button"
          onClick={() => setGallery(true)}
          className="expand"
          aria-label={"Enlarge " + product.name + " photograph"}
        >
          <Expand size={18} />
        </button>
      </div>
      <div className="product-body">
        <div className="product-category">
          {product.origin || "OUR HOME TASTE"}
        </div>
        <h3>{product.name}</h3>
        <p>{product.description}</p>
        {product.variants.length > 1 ? (
          <label className="variant-label">
            Size
            <select
              value={variant}
              onChange={(e) => setVariant(e.target.value)}
            >
              {product.variants.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.size}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <div className="variant-label">
            {v?.size || "Size to be confirmed"}
          </div>
        )}
        <div className="price-line">
          <strong>{canOrder ? money(v.priceCents) : "Price on request"}</strong>
          <span className={canOrder ? "available" : "pending"}>
            {canOrder
              ? demo
                ? "Sale Price"
                : "Available"
              : "Awaiting confirmation"}
          </span>
        </div>
        <div className="product-controls">
          <QuantitySelector
            value={quantity}
            onChange={setQuantity}
            label={product.name + " quantity"}
          />
          <button
            className="button add-button"
            disabled={!canOrder || existing >= 99}
            onClick={() => onAdd(product.slug, variant, quantity)}
          >
            {existing ? (
              <>
                <Check size={15} /> Add more
              </>
            ) : (
              <>
                Add to Quote <ArrowRight size={15} />
              </>
            )}
          </button>
        </div>
      </div>
      {gallery && (
        <Gallery
          images={product.images}
          name={product.name}
          onClose={() => setGallery(false)}
        />
      )}
    </article>
  );
}
