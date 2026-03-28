import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/client";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  Package,
  ShoppingBag,
  Users,
  Plus,
  Pencil,
  Trash2,
  LayoutDashboard,
} from "lucide-react";

const ORDER_STATUSES = ["PENDING", "CONFIRMED", "OUT_FOR_DELIVERY", "DELIVERED"];
const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "products", label: "Products", icon: Package },
  { id: "orders", label: "Orders", icon: ShoppingBag },
  { id: "users", label: "Users", icon: Users },
];

function PanelSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-28 animate-pulse rounded-3xl bg-white/70" />
      <div className="h-28 animate-pulse rounded-3xl bg-white/70" />
      <div className="h-64 animate-pulse rounded-3xl bg-white/70" />
    </div>
  );
}

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "Bouquets",
    featured: false,
    slug: "",
    imageUrl: "",
  });

  const summary = useMemo(
    () => [
      { title: "Total Orders", value: stats?.totalOrders || 0, icon: ShoppingBag },
      {
        title: "Revenue",
        value: `₹${Number(stats?.revenue || 0).toLocaleString("en-IN")}`,
        icon: BarChart3,
      },
      { title: "Users", value: stats?.totalUsers || 0, icon: Users },
    ],
    [stats]
  );

  const loadAll = async () => {
    setLoading(true);
    try {
      const [d, p, o, u] = await Promise.all([
        api.get("/admin/dashboard"),
        api.get("/products", { params: { sort: "newest", maxPrice: 99999999 } }),
        api.get("/orders"),
        api.get("/admin/users"),
      ]);
      setStats(d.data);
      setProducts(p.data);
      setOrders(o.data);
      setUsers(u.data);
    } catch {
      toast.error("Failed to load admin data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openCreateModal = () => {
    setForm({
      name: "",
      description: "",
      price: "",
      category: "Bouquets",
      featured: false,
      slug: "",
      imageUrl: "",
    });
    setModal({ type: "create" });
  };

  const openEditModal = (p) => {
    setForm({
      name: p.name,
      description: p.description,
      price: String(p.price),
      category: p.category,
      featured: p.featured,
      slug: p.slug || "",
      imageUrl: p.images?.[0] || "",
    });
    setModal({ type: "edit", id: p.id, images: p.images || [] });
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    if (!form.name || !form.description || !form.price || !form.category) {
      return toast.error("Please fill all required fields");
    }
    setSaving(true);
    const fd = new FormData();
    fd.append("name", form.name);
    fd.append("description", form.description);
    fd.append("price", form.price);
    fd.append("category", form.category);
    fd.append("featured", form.featured ? "true" : "false");
    if (form.slug) fd.append("slug", form.slug);
    if (form.imageUrl) fd.append("existingImages", JSON.stringify([form.imageUrl]));
    const fileInput = e.target.images;
    if (fileInput?.files?.length) {
      for (const f of fileInput.files) fd.append("images", f);
    } else if (modal?.images?.length && !form.imageUrl) {
      fd.append("existingImages", JSON.stringify(modal.images));
    }

    try {
      if (modal?.type === "edit") {
        await api.put(`/products/${modal.id}`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Product updated");
      } else {
        await api.post("/products", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Product created");
      }
      setModal(null);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const removeProduct = async (id) => {
    if (!confirm("Delete this product?")) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success("Deleted");
      loadAll();
    } catch {
      toast.error("Delete failed");
    }
  };

  const updateOrder = async (id, status) => {
    try {
      await api.patch(`/orders/${id}/status`, { status });
      toast.success("Order updated");
      loadAll();
    } catch {
      toast.error("Update failed");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
      <aside className="rounded-3xl border border-rose-100 bg-white p-4 shadow-sm">
        <h2 className="px-2 pb-3 text-lg font-bold text-slate-900">Admin Panel</h2>
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-sm font-medium transition ${
                activeTab === item.id
                  ? "bg-slate-900 text-white shadow-soft"
                  : "text-slate-600 hover:bg-rose-50"
              }`}
            >
              <item.icon size={16} />
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      <section>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {loading ? (
              <PanelSkeleton />
            ) : (
              <>
                {activeTab === "dashboard" && (
                  <div className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-3">
                      {summary.map((card) => (
                        <div key={card.title} className="rounded-3xl border border-rose-100 bg-white p-6 shadow-sm">
                          <div className="flex items-center justify-between">
                            <p className="text-sm text-slate-500">{card.title}</p>
                            <card.icon size={18} className="text-rose-500" />
                          </div>
                          <p className="mt-3 text-3xl font-bold text-slate-900">{card.value}</p>
                        </div>
                      ))}
                    </div>
                    <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-sm">
                      <h3 className="font-semibold text-slate-900">Recent Orders</h3>
                      <div className="mt-4 space-y-2">
                        {stats?.recentOrders?.length ? (
                          stats.recentOrders.map((o) => (
                            <div
                              key={o.id}
                              className="grid grid-cols-3 rounded-2xl bg-rose-50/50 px-4 py-3 text-sm"
                            >
                              <span>#{o.id}</span>
                              <span>{o.user?.name || "User"}</span>
                              <span className="text-right">₹{Number(o.totalPrice).toLocaleString("en-IN")}</span>
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-slate-500">No recent orders.</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "products" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-semibold text-slate-900">Products</h3>
                      <button
                        type="button"
                        onClick={openCreateModal}
                        className="inline-flex items-center gap-2 rounded-2xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white"
                      >
                        <Plus size={16} /> Add Product
                      </button>
                    </div>
                    <div className="overflow-x-auto rounded-3xl border border-rose-100 bg-white">
                      <table className="min-w-full text-left text-sm">
                        <thead className="bg-rose-50/80 text-xs uppercase text-slate-500">
                          <tr>
                            <th className="px-4 py-3">Name</th>
                            <th className="px-4 py-3">Category</th>
                            <th className="px-4 py-3">Price</th>
                            <th className="px-4 py-3">Featured</th>
                            <th className="px-4 py-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {products.map((p) => (
                            <tr key={p.id} className="border-t border-rose-50">
                              <td className="px-4 py-3 font-medium">{p.name}</td>
                              <td className="px-4 py-3">{p.category}</td>
                              <td className="px-4 py-3">₹{Number(p.price).toLocaleString("en-IN")}</td>
                              <td className="px-4 py-3">{p.featured ? "Yes" : "No"}</td>
                              <td className="px-4 py-3 text-right">
                                <button
                                  type="button"
                                  className="mr-2 inline-flex text-rose-600"
                                  onClick={() => openEditModal(p)}
                                >
                                  <Pencil size={16} />
                                </button>
                                <button type="button" className="text-red-500" onClick={() => removeProduct(p.id)}>
                                  <Trash2 size={16} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {activeTab === "orders" && (
                  <div className="space-y-4">
                    <h3 className="text-xl font-semibold text-slate-900">Orders</h3>
                    {orders.map((o) => (
                      <div key={o.id} className="rounded-3xl border border-rose-100 bg-white p-4 shadow-sm">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="font-semibold">Order #{o.id}</p>
                            <p className="text-sm text-slate-500">
                              {o.user?.name} · ₹{Number(o.totalPrice).toLocaleString("en-IN")}
                            </p>
                          </div>
                          <select
                            className="rounded-2xl border border-rose-100 px-3 py-2 text-sm"
                            value={o.orderStatus}
                            onChange={(e) => updateOrder(o.id, e.target.value)}
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s.replaceAll("_", " ")}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === "users" && (
                  <div className="space-y-4">
                    <h3 className="text-xl font-semibold text-slate-900">Users</h3>
                    <div className="overflow-x-auto rounded-3xl border border-rose-100 bg-white">
                      <table className="min-w-full text-left text-sm">
                        <thead className="bg-rose-50/80">
                          <tr>
                            <th className="px-4 py-3">Name</th>
                            <th className="px-4 py-3">Email</th>
                            <th className="px-4 py-3">Role</th>
                          </tr>
                        </thead>
                        <tbody>
                          {users.map((u) => (
                            <tr key={u.id} className="border-t border-rose-50">
                              <td className="px-4 py-3">{u.name}</td>
                              <td className="px-4 py-3">{u.email}</td>
                              <td className="px-4 py-3">{u.role}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </section>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={saveProduct}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
          >
            <h3 className="text-lg font-bold">{modal.type === "edit" ? "Edit Product" : "Add Product"}</h3>
            <div className="mt-4 space-y-3">
              <input
                required
                className="w-full rounded-2xl border border-rose-100 px-3 py-2 text-sm"
                placeholder="Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <textarea
                required
                className="w-full rounded-2xl border border-rose-100 px-3 py-2 text-sm"
                placeholder="Description"
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
              <input
                required
                type="number"
                className="w-full rounded-2xl border border-rose-100 px-3 py-2 text-sm"
                placeholder="Price"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
              <input
                className="w-full rounded-2xl border border-rose-100 px-3 py-2 text-sm"
                placeholder="Category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              />
              <input
                className="w-full rounded-2xl border border-rose-100 px-3 py-2 text-sm"
                placeholder="Slug (optional)"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
              />
              <input
                className="w-full rounded-2xl border border-rose-100 px-3 py-2 text-sm"
                placeholder="Image URL (optional)"
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              />
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                />
                Featured
              </label>
              <input name="images" type="file" accept="image/*" multiple className="text-sm" />
            </div>
            <div className="mt-6 flex gap-2">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 rounded-2xl bg-slate-900 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save"}
              </button>
              <button
                type="button"
                className="flex-1 rounded-2xl border py-2 text-sm"
                onClick={() => setModal(null)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
