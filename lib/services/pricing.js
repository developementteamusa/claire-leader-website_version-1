export const money = (cents) =>
  Number.isInteger(cents)
    ? new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(cents / 100)
    : "Pending confirmation";
export function calculateTotals(
  items,
  deliveryFeeCents = null,
  taxCents = null,
) {
  const subtotalCents = items.reduce((sum, item) => {
    if (
      !Number.isSafeInteger(item.unitPriceCents) ||
      item.unitPriceCents < 0 ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 99
    )
      throw Error("Invalid line item");
    const next = sum + item.quantity * item.unitPriceCents;
    if (!Number.isSafeInteger(next)) throw Error("Invalid subtotal");
    return next;
  }, 0);
  for (const fee of [deliveryFeeCents, taxCents])
    if (fee !== null && (!Number.isSafeInteger(fee) || fee < 0))
      throw Error("Invalid fee");
  const totalEstimateCents =
    deliveryFeeCents === null || taxCents === null
      ? null
      : subtotalCents + deliveryFeeCents + taxCents;
  if (totalEstimateCents !== null && !Number.isSafeInteger(totalEstimateCents))
    throw Error("Invalid total");
  return { subtotalCents, deliveryFeeCents, taxCents, totalEstimateCents };
}
export function priceItems(requested, products, demo = false) {
  const seen = new Set();
  return requested.map((i) => {
    const key = i.productSlug + ":" + i.variantId;
    if (seen.has(key)) throw Error("Duplicate product selection");
    seen.add(key);
    const p = products.find(
      (x) => x.slug === i.productSlug && x.isActive !== false,
    );
    const v = p?.variants.find((x) => x.id === i.variantId);
    if (
      !v ||
      !v.available ||
      (!demo && !v.approved) ||
      !Number.isSafeInteger(v.priceCents) ||
      v.priceCents < 0
    )
      throw Error(
        "An item is unavailable or its price has not been confirmed.",
      );
    return {
      productSlug: p.slug,
      variantId: v.id,
      sku: p.sku,
      name: p.name,
      size: v.size,
      quantity: i.quantity,
      unitPriceCents: v.priceCents,
      lineTotalCents: v.priceCents * i.quantity,
    };
  });
}
