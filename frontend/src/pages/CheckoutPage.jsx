import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api/client";
import { useCart } from "../context/CartContext";

export default function CheckoutPage() {
  const { items, subtotal, clear } = useCart();
  const navigate = useNavigate();
  const [payment, setPayment] = useState("cod");
  const [address, setAddress] = useState({
    fullName: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
  });

  if (!items.length) {
    return <Navigate to="/cart" replace />;
  }

  const placeOrder = async () => {
    if (!address.fullName || !address.phone || !address.street || !address.city || !address.pincode) {
      toast.error("Please fill the address form");
      return;
    }

    const payload = {
      items: items.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
        price: i.price,
        name: i.name,
        imageUrl: i.imageUrl,
      })),
      totalPrice: subtotal,
      paymentMethod: payment,
      address,
    };

    try {
      const { data } = await api.post("/orders", payload);

      if (payment === "razorpay" && data.razorpayOrder) {
        const key = import.meta.env.VITE_RAZORPAY_KEY_ID;
        if (!key) {
          toast.error("Razorpay key missing in frontend env");
          return;
        }
        const rzp = new window.Razorpay({
          key,
          amount: data.razorpayOrder.amount,
          currency: data.razorpayOrder.currency,
          order_id: data.razorpayOrder.id,
          name: "AKSA Blooms",
          description: `Order #${data.order.id}`,
          handler: async (response) => {
            try {
              await api.post("/orders/verify-payment", {
                orderId: data.order.id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              });
              toast.success("Payment successful");
              clear();
              navigate("/account");
            } catch {
              toast.error("Verification failed");
            }
          },
          theme: { color: "#f43f5e" },
        });
        rzp.open();
        return;
      }

      toast.success("Order placed");
      clear();
      navigate("/account");
    } catch (e) {
      toast.error(e.response?.data?.message || "Order failed");
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900">Delivery address</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {["fullName", "phone", "street", "city", "state", "pincode", "country"].map((field) => (
            <input
              key={field}
              className="rounded-2xl border border-rose-100 px-4 py-3 text-sm outline-none focus:border-rose-300 sm:col-span-2"
              placeholder={field}
              value={address[field]}
              onChange={(e) => setAddress({ ...address, [field]: e.target.value })}
            />
          ))}
        </div>
      </div>

      <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900">Payment</h2>
        <label className="mt-4 flex items-center gap-3 rounded-2xl border border-rose-100 px-4 py-3">
          <input
            type="radio"
            name="pay"
            checked={payment === "cod"}
            onChange={() => setPayment("cod")}
          />
          <span>Cash on delivery</span>
        </label>
        <label className="mt-2 flex items-center gap-3 rounded-2xl border border-rose-100 px-4 py-3">
          <input
            type="radio"
            name="pay"
            checked={payment === "razorpay"}
            onChange={() => setPayment("razorpay")}
          />
          <span>Razorpay (cards, UPI, netbanking)</span>
        </label>

        <p className="mt-6 text-2xl font-bold text-slate-900">₹{subtotal.toLocaleString("en-IN")}</p>
        <button
          type="button"
          onClick={placeOrder}
          className="mt-6 w-full rounded-2xl bg-gradient-to-r from-rose-500 to-rose-600 py-3 text-sm font-semibold text-white"
        >
          Place order
        </button>
      </div>
    </div>
  );
}
