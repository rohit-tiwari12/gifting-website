import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import SectionTitle from "../components/SectionTitle";

const emptyAddr = {
  label: "Home",
  fullName: "",
  phone: "",
  street: "",
  city: "",
  state: "",
  pincode: "",
  country: "India",
};

export default function AccountPage() {
  const { user, saveAddresses } = useAuth();
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState(user?.addresses || []);
  const [form, setForm] = useState(emptyAddr);

  useEffect(() => {
    api.get("/orders/mine").then((r) => setOrders(r.data));
  }, []);

  useEffect(() => {
    if (user?.addresses) setAddresses(user.addresses);
  }, [user]);

  const addAddress = async (e) => {
    e.preventDefault();
    if (!form.fullName || !form.phone || !form.street || !form.city || !form.pincode) {
      toast.error("Fill required address fields");
      return;
    }
    const next = [...(addresses || []), form];
    await saveAddresses(next);
    setForm(emptyAddr);
    toast.success("Address saved");
  };

  const statusLabel = (s) =>
    ({
      PENDING: "Pending",
      CONFIRMED: "Confirmed",
      OUT_FOR_DELIVERY: "Out for delivery",
      DELIVERED: "Delivered",
    }[s] || s);

  return (
    <div>
      <SectionTitle eyebrow="Your space" title="Orders & saved addresses" />

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-sm">
          <h3 className="font-bold text-slate-900">Recent orders</h3>
          <div className="mt-4 space-y-3">
            {orders.map((o) => (
              <div key={o.id} className="rounded-2xl border border-rose-50 bg-rose-50/40 p-4">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-slate-900">Order #{o.id}</p>
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-rose-600">
                    {statusLabel(o.orderStatus)}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-600">
                  ₹{Number(o.totalPrice).toLocaleString("en-IN")} · {o.paymentMethod}
                </p>
              </div>
            ))}
            {!orders.length && <p className="text-sm text-slate-500">No orders yet.</p>}
          </div>
        </div>

        <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-sm">
          <h3 className="font-bold text-slate-900">Saved addresses</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            {(addresses || []).map((a, i) => (
              <li key={i} className="rounded-2xl border border-rose-50 bg-rose-50/30 p-3">
                <p className="font-semibold text-slate-900">{a.label}</p>
                <p>
                  {a.fullName}, {a.phone}
                </p>
                <p>
                  {a.street}, {a.city}, {a.state} {a.pincode}
                </p>
              </li>
            ))}
          </ul>

          <form onSubmit={addAddress} className="mt-6 space-y-3 border-t border-rose-100 pt-6">
            <p className="text-sm font-semibold text-slate-900">Add new address</p>
            <input
              className="w-full rounded-2xl border border-rose-100 px-3 py-2 text-sm"
              placeholder="Label (e.g. Home)"
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
            />
            {["fullName", "phone", "street", "city", "state", "pincode", "country"].map((f) => (
              <input
                key={f}
                className="w-full rounded-2xl border border-rose-100 px-3 py-2 text-sm"
                placeholder={f}
                value={form[f]}
                onChange={(e) => setForm({ ...form, [f]: e.target.value })}
              />
            ))}
            <button
              type="submit"
              className="w-full rounded-2xl bg-rose-600 py-2 text-sm font-semibold text-white"
            >
              Save address
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
