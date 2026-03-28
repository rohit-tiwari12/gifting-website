import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Flower2, Gift, Heart } from "lucide-react";
import api from "../api/client";
import ProductCard from "../components/ProductCard";
import SectionTitle from "../components/SectionTitle";
import { ProductGridSkeleton } from "../components/Skeleton";
import Testimonials from "../components/Testimonials";

const categories = [
  { label: "Flowers", icon: Flower2, to: "/shop?category=Flowers", color: "from-rose-400 to-rose-600" },
  { label: "Bouquets", icon: Heart, to: "/shop?category=Bouquets", color: "from-fuchsia-400 to-pink-600" },
  { label: "Gifts", icon: Gift, to: "/shop?category=Gifts", color: "from-emerald-400 to-teal-600" },
  { label: "Combos", icon: Gift, to: "/shop?category=Combos", color: "from-amber-400 to-orange-500" },
];

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/products/featured")
      .then((r) => setFeatured(r.data))
      .catch(() => setFeatured([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <section className="relative overflow-hidden rounded-[2rem] border border-rose-100 bg-gradient-to-br from-rose-100 via-white to-mint-100 p-8 sm:p-12 lg:p-16">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-rose-600 shadow-sm"
            >
              <Flower2 size={14} /> Artisan floristry & gifting
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="mt-4 text-4xl font-bold leading-tight text-slate-900 sm:text-5xl"
            >
              Flowers that feel{" "}
              <span className="bg-gradient-to-r from-rose-500 to-fuchsia-500 bg-clip-text text-transparent">
                unforgettable
              </span>
            </motion.h1>
            <p className="mt-4 max-w-xl text-lg text-slate-600">
              Premium bouquets, curated gifts, and a bouquet builder crafted for real celebrations — with smooth
              checkout and trusted delivery.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-soft"
              >
                Explore shop <ArrowRight size={16} />
              </Link>
              <Link
                to="/bouquet-builder"
                className="inline-flex items-center gap-2 rounded-2xl border border-rose-200 bg-white px-6 py-3 text-sm font-semibold text-rose-600"
              >
                Build a bouquet
              </Link>
            </div>
          </div>
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="relative"
          >
            <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-tr from-rose-200/60 to-mint-200/50 blur-2xl" />
            <img
              src="https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?w=1400&q=80"
              alt="Premium bouquet"
              className="relative z-10 rounded-[2rem] object-cover shadow-soft"
            />
          </motion.div>
        </div>
      </section>

      <section className="mt-20">
        <SectionTitle
          eyebrow="Categories"
          title="Shop by occasion & style"
          subtitle="Soft pastels, lush textures, and packaging that feels as special as the moment."
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c, i) => (
            <motion.div key={c.label} whileHover={{ y: -4 }} transition={{ delay: i * 0.03 }}>
              <Link
                to={c.to}
                className={`flex items-center gap-4 rounded-3xl border border-white/60 bg-white p-5 shadow-sm transition hover:shadow-soft`}
              >
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${c.color} text-white shadow-md`}
                >
                  <c.icon size={22} />
                </span>
                <div>
                  <p className="font-bold text-slate-900">{c.label}</p>
                  <p className="text-xs text-slate-500">Explore collection</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="mt-24">
        <SectionTitle
          eyebrow="Featured"
          title="Handpicked for you"
          subtitle="Our bestsellers — refreshed weekly with seasonal blooms."
        />
        {loading ? (
          <ProductGridSkeleton />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        )}
      </section>

      <Testimonials />
    </div>
  );
}
