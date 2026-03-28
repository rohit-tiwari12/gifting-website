import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api/client";
import ProductCard from "../components/ProductCard";
import { ProductGridSkeleton } from "../components/Skeleton";
import SectionTitle from "../components/SectionTitle";

export default function ShopPage() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState(params.get("q") || "");

  const filters = useMemo(
    () => ({
      search: params.get("q") || "",
      category: params.get("category") || "all",
      sort: params.get("sort") || "newest",
      minPrice: params.get("min") || "0",
      maxPrice: params.get("max") || "500000",
    }),
    [params]
  );

  useEffect(() => {
    setSearchInput(params.get("q") || "");
  }, [params]);

  useEffect(() => {
    api.get("/products/categories/all").then((r) => setCategories(r.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .get("/products", { params: filters })
      .then((r) => setProducts(r.data))
      .finally(() => setLoading(false));
  }, [filters]);

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value === "" || value === "all") next.delete(key);
    else next.set(key, value);
    setParams(next);
  };

  return (
    <div>
      <SectionTitle
        eyebrow="Shop"
        title="Discover the collection"
        subtitle="Filter by category and price, search by name, and sort to your taste."
      />

      <div className="mb-8 grid gap-3 rounded-3xl border border-rose-100 bg-white/90 p-4 shadow-sm md:grid-cols-4">
        <input
          placeholder="Search products… (press Enter)"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onBlur={() => update("q", searchInput)}
          onKeyDown={(e) => e.key === "Enter" && update("q", searchInput)}
          className="rounded-2xl border border-rose-100 bg-rose-50/50 px-4 py-3 text-sm outline-none focus:border-rose-300"
        />
        <select
          value={filters.category}
          onChange={(e) => update("category", e.target.value)}
          className="rounded-2xl border border-rose-100 bg-white px-4 py-3 text-sm"
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={filters.sort}
          onChange={(e) => update("sort", e.target.value)}
          className="rounded-2xl border border-rose-100 bg-white px-4 py-3 text-sm"
        >
          <option value="newest">Newest</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="name_asc">Name A–Z</option>
        </select>
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Min ₹"
            defaultValue={filters.minPrice}
            onBlur={(e) => update("min", e.target.value)}
            className="w-full rounded-2xl border border-rose-100 px-3 py-3 text-sm"
          />
          <input
            type="number"
            placeholder="Max ₹"
            defaultValue={filters.maxPrice}
            onBlur={(e) => update("max", e.target.value)}
            className="w-full rounded-2xl border border-rose-100 px-3 py-3 text-sm"
          />
        </div>
      </div>

      {loading ? (
        <ProductGridSkeleton count={8} />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
