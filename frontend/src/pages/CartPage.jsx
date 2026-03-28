import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Trash2 } from "lucide-react";
import { useCart } from "../context/CartContext";

export default function CartPage() {
  const { items, subtotal, updateQty, removeItem } = useCart();

  if (!items.length) {
    return (
      <div className="rounded-3xl border border-dashed border-rose-200 bg-white/80 p-16 text-center">
        <p className="text-lg font-semibold text-slate-900">Your cart is empty</p>
        <p className="mt-2 text-slate-600">Discover blooms and gifts in the shop.</p>
        <Link
          to="/shop"
          className="mt-6 inline-block rounded-2xl bg-rose-600 px-6 py-3 text-sm font-semibold text-white"
        >
          Browse shop
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        {items.map((item) => (
          <motion.div
            layout
            key={`${item.productId}-${item.variantKey || "default"}`}
            className="flex gap-4 rounded-3xl border border-rose-100 bg-white p-4 shadow-sm"
          >
            <img src={item.imageUrl} alt="" className="h-24 w-24 rounded-2xl object-cover" />
            <div className="flex flex-1 flex-col justify-between">
              <div>
                <p className="font-semibold text-slate-900">{item.name}</p>
                <p className="text-sm text-slate-500">₹{Number(item.price).toLocaleString("en-IN")} each</p>
              </div>
              <div className="mt-2 flex items-center gap-3">
                <input
                  type="number"
                  min="1"
                  className="w-20 rounded-xl border border-rose-100 px-2 py-1 text-sm"
                  value={item.quantity}
                  onChange={(e) =>
                    updateQty(item.productId, item.variantKey, e.target.value)
                  }
                />
                <button
                  type="button"
                  onClick={() => removeItem(item.productId, item.variantKey)}
                  className="text-rose-500 hover:text-rose-700"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
            <div className="text-right font-bold text-slate-900">
              ₹{(Number(item.price) * item.quantity).toLocaleString("en-IN")}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="h-fit rounded-3xl border border-rose-100 bg-white p-6 shadow-soft">
        <p className="text-sm font-semibold text-slate-500">Subtotal</p>
        <p className="mt-2 text-3xl font-bold text-slate-900">₹{subtotal.toLocaleString("en-IN")}</p>
        <Link
          to="/checkout"
          className="mt-6 block rounded-2xl bg-slate-900 py-3 text-center text-sm font-semibold text-white"
        >
          Proceed to checkout
        </Link>
        <Link to="/shop" className="mt-3 block text-center text-sm text-rose-600 hover:underline">
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
