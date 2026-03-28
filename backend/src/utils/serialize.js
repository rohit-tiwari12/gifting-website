/** Convert Prisma Decimal to number for JSON */
function toNum(v) {
  if (v == null) return v;
  if (typeof v === "object" && typeof v.toNumber === "function") return v.toNumber();
  return Number(v);
}

function productOut(p) {
  if (!p) return p;
  return {
    ...p,
    price: toNum(p.price),
  };
}

function orderOut(o) {
  if (!o) return o;
  return {
    ...o,
    totalPrice: toNum(o.totalPrice),
    items: o.items?.map((i) => ({
      ...i,
      price: toNum(i.price),
    })),
  };
}

function bouquetOut(b) {
  if (!b) return b;
  return { ...b, price: toNum(b.price) };
}

module.exports = { toNum, productOut, orderOut, bouquetOut };
