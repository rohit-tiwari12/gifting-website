import { motion } from "framer-motion";
import { Link } from "react-router-dom";

export default function ProductCard({ product, index = 0 }) {
  const img = product.images?.[0];
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -6 }}
      className="group overflow-hidden rounded-3xl border border-rose-100/80 bg-white shadow-sm transition-shadow hover:shadow-soft"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={img}
          alt={product.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 transition group-hover:opacity-100" />
      </div>
      <div className="p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-rose-500">{product.category}</p>
        <h3 className="mt-1 text-lg font-bold text-slate-900">{product.name}</h3>
        <div className="mt-4 flex items-center justify-between">
          <span className="text-xl font-bold text-slate-900">₹{Number(product.price).toLocaleString("en-IN")}</span>
          <Link
            to={`/product/${product.id}`}
            className="rounded-2xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-soft"
          >
            View
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
