import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import SectionTitle from "../components/SectionTitle";

const FLOWERS = [
  { name: "Red Roses", price: 95 },
  { name: "White Lilies", price: 120 },
  { name: "Purple Orchids", price: 140 },
  { name: "Pink Carnations", price: 75 },
];

const WRAPS = [
  { style: "Classic Wrap", price: 99 },
  { style: "Luxury Korean", price: 199 },
  { style: "Rustic Kraft", price: 129 },
];

const ADDONS = [
  { name: "Belgian Chocolates", price: 299 },
  { name: "Greeting Card", price: 149 },
];

export default function BouquetBuilderPage() {
  const { user } = useAuth();
  const { addItem } = useCart();
  const [customProduct, setCustomProduct] = useState(null);
  const [qty, setQty] = useState(FLOWERS.map(() => 0));
  const [wrap, setWrap] = useState(WRAPS[0]);
  const [addonSel, setAddonSel] = useState({});

  useEffect(() => {
    api
      .get("/products/slug/custom-bouquet")
      .then((r) => setCustomProduct(r.data))
      .catch(() => setCustomProduct(null));
  }, []);

  const total = useMemo(() => {
    const flowerCost = FLOWERS.reduce((s, f, i) => s + f.price * qty[i], 0);
    const wrapCost = wrap.price;
    const addCost = ADDONS.filter((a) => addonSel[a.name]).reduce((s, a) => s + a.price, 0);
    return flowerCost + wrapCost + addCost;
  }, [qty, wrap, addonSel]);

  const saveConfig = async () => {
    const flowerSelection = FLOWERS.map((f, i) => ({
      name: f.name,
      quantity: qty[i],
      unitPrice: f.price,
    })).filter((x) => x.quantity > 0);

    if (!flowerSelection.length) {
      toast.error("Select at least one flower");
      return;
    }

    const payload = {
      flowerSelection,
      wrapping: wrap,
      addOns: ADDONS.filter((a) => addonSel[a.name]),
      note: "",
    };

    if (user) {
      try {
        await api.post("/bouquets", payload);
        toast.success("Configuration saved to your account");
      } catch {
        toast.error("Could not save — try again");
      }
    }

    if (!customProduct) {
      toast.error("Custom product not loaded");
      return;
    }

    addItem({
      productId: customProduct.id,
      name: `Custom Bouquet · ${wrap.style}`,
      price: total,
      imageUrl: customProduct.images?.[0],
      variantKey: `custom-${Date.now()}`,
      quantity: 1,
      customConfig: payload,
    });
    toast.success("Added custom bouquet to cart");
  };

  return (
    <div>
      <SectionTitle
        eyebrow="Designer"
        title="Build your bouquet"
        subtitle="Pick stems, wrapping, and add-ons — price updates live. Save when signed in."
      />

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-6 rounded-3xl border border-rose-100 bg-white p-6 shadow-sm">
          <h3 className="font-bold text-slate-900">Flowers</h3>
          {FLOWERS.map((f, i) => (
            <div key={f.name} className="flex items-center justify-between gap-4">
              <div>
                <p className="font-medium">{f.name}</p>
                <p className="text-xs text-slate-500">₹{f.price} / stem</p>
              </div>
              <input
                type="number"
                min="0"
                className="w-24 rounded-2xl border border-rose-100 px-3 py-2 text-sm"
                value={qty[i]}
                onChange={(e) => {
                  const v = [...qty];
                  v[i] = Math.max(0, Number(e.target.value));
                  setQty(v);
                }}
              />
            </div>
          ))}

          <div>
            <h3 className="font-bold text-slate-900">Wrapping</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {WRAPS.map((w) => (
                <button
                  key={w.style}
                  type="button"
                  onClick={() => setWrap(w)}
                  className={`rounded-2xl border px-4 py-2 text-sm ${
                    wrap.style === w.style
                      ? "border-rose-500 bg-rose-50"
                      : "border-rose-100 bg-white"
                  }`}
                >
                  {w.style} (+₹{w.price})
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-bold text-slate-900">Add-ons</h3>
            <div className="mt-2 space-y-2">
              {ADDONS.map((a) => (
                <label key={a.name} className="flex items-center justify-between rounded-2xl border px-4 py-2">
                  <span>
                    {a.name} <span className="text-slate-500">(+₹{a.price})</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={!!addonSel[a.name]}
                    onChange={(e) => setAddonSel((p) => ({ ...p, [a.name]: e.target.checked }))}
                  />
                </label>
              ))}
            </div>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={saveConfig}
            className="w-full rounded-2xl bg-slate-900 py-3 text-sm font-semibold text-white"
          >
            Save & add to cart
          </motion.button>
        </div>

        <div className="relative overflow-hidden rounded-3xl border border-rose-100 bg-gradient-to-br from-rose-100 via-white to-mint-100 p-8">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-rose-200/50 blur-3xl" />
          <p className="text-sm font-semibold text-rose-600">Live preview</p>
          <p className="mt-2 text-4xl font-bold text-slate-900">₹{total.toLocaleString("en-IN")}</p>
          <p className="mt-4 text-sm text-slate-600">
            Your selection updates the total instantly. We&apos;ll assemble exactly what you choose.
          </p>
          <img
            src="https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=1200&q=80"
            alt="Preview"
            className="mt-6 rounded-3xl object-cover shadow-soft"
          />
        </div>
      </div>
    </div>
  );
}
