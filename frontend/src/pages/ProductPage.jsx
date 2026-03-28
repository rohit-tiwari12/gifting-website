import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api/client";
import ImageZoom from "../components/ImageZoom";
import { useCart } from "../context/CartContext";
import { motion } from "framer-motion";

export default function ProductPage() {
  const { id } = useParams();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [active, setActive] = useState(0);
  const [wrap, setWrap] = useState("");
  const [extras, setExtras] = useState({});

  useEffect(() => {
    api.get(`/products/${id}`).then((r) => {
      setProduct(r.data);
      const c = r.data.customization;
      if (c?.wrappingStyles?.length) setWrap(c.wrappingStyles[0]);
    });
  }, [id]);

  if (!product) {
    return (
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="aspect-square animate-pulse rounded-3xl bg-rose-100" />
        <div className="space-y-4">
          <div className="h-8 w-2/3 animate-pulse rounded bg-rose-100" />
          <div className="h-24 animate-pulse rounded bg-rose-100" />
        </div>
      </div>
    );
  }

  const customization = product.customization || {};
  const extraList = customization.extras || [];
  const wrapList = customization.wrappingStyles || [];

  let extraTotal = 0;
  extraList.forEach((e) => {
    if (extras[e.name]) extraTotal += Number(e.price);
  });

  const unitPrice = Number(product.price) + extraTotal;

  const add = () => {
    addItem({
      productId: product.id,
      name: `${product.name}${wrap ? ` · ${wrap}` : ""}`,
      price: unitPrice,
      imageUrl: product.images?.[0],
      variantKey: `${wrap}-${JSON.stringify(extras)}`,
      customConfig: { wrap, extras },
    });
    toast.success("Added to cart");
  };

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <div>
        <ImageZoom src={product.images?.[active]} alt={product.name} />
        {product.images?.length > 1 && (
          <div className="mt-4 flex gap-2 overflow-x-auto">
            {product.images.map((img, i) => (
              <button
                key={img}
                type="button"
                onClick={() => setActive(i)}
                className={`h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl border-2 ${
                  active === i ? "border-rose-500" : "border-transparent"
                }`}
              >
                <img src={img} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
        <p className="mt-3 text-xs text-slate-500">Hover to zoom — crafted imagery for detail.</p>
      </div>

      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-rose-500">{product.category}</p>
        <h1 className="mt-2 text-4xl font-bold text-slate-900">{product.name}</h1>
        <p className="mt-4 text-lg text-slate-600">{product.description}</p>
        <p className="mt-6 text-3xl font-bold text-slate-900">₹{unitPrice.toLocaleString("en-IN")}</p>

        {wrapList.length > 0 && (
          <div className="mt-8">
            <p className="text-sm font-semibold text-slate-900">Wrapping style</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {wrapList.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setWrap(w)}
                  className={`rounded-2xl border px-4 py-2 text-sm ${
                    wrap === w
                      ? "border-rose-500 bg-rose-50 text-rose-700"
                      : "border-rose-100 bg-white text-slate-700"
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>
        )}

        {extraList.length > 0 && (
          <div className="mt-6">
            <p className="text-sm font-semibold text-slate-900">Add-ons</p>
            <div className="mt-2 space-y-2">
              {extraList.map((e) => (
                <label
                  key={e.name}
                  className="flex cursor-pointer items-center justify-between rounded-2xl border border-rose-100 bg-white px-4 py-3"
                >
                  <span className="text-sm">{e.name}</span>
                  <span className="flex items-center gap-3 text-sm font-semibold">
                    +₹{e.price}
                    <input
                      type="checkbox"
                      checked={!!extras[e.name]}
                      onChange={(ev) =>
                        setExtras((prev) => ({ ...prev, [e.name]: ev.target.checked }))
                      }
                    />
                  </span>
                </label>
              ))}
            </div>
          </div>
        )}

        <motion.div className="mt-10 flex flex-wrap gap-3" whileHover={{ scale: 1.01 }}>
          <button
            type="button"
            onClick={add}
            className="rounded-2xl bg-gradient-to-r from-rose-500 to-rose-600 px-8 py-3 text-sm font-semibold text-white shadow-soft"
          >
            Add to cart
          </button>
          <Link
            to="/cart"
            className="rounded-2xl border border-slate-200 px-8 py-3 text-sm font-semibold text-slate-800"
          >
            View cart
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
