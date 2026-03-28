import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";

export default function AuthPage() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      await login(form, mode === "register");
      toast.success(mode === "register" ? "Welcome aboard" : "Welcome back");
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Authentication failed");
    }
  };

  return (
    <div className="mx-auto max-w-md">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl border border-rose-100 bg-white p-8 shadow-soft"
      >
        <h1 className="text-center text-2xl font-bold text-slate-900">
          {mode === "register" ? "Create account" : "Welcome back"}
        </h1>
        <p className="mt-2 text-center text-sm text-slate-600">
          Sign in to save addresses, track orders, and checkout faster.
        </p>
        <form onSubmit={submit} className="mt-8 space-y-4">
          {mode === "register" && (
            <input
              required
              className="w-full rounded-2xl border border-rose-100 px-4 py-3 text-sm"
              placeholder="Full name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          )}
          <input
            required
            type="email"
            className="w-full rounded-2xl border border-rose-100 px-4 py-3 text-sm"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <input
            required
            type="password"
            className="w-full rounded-2xl border border-rose-100 px-4 py-3 text-sm"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <button
            type="submit"
            className="w-full rounded-2xl bg-slate-900 py-3 text-sm font-semibold text-white"
          >
            {mode === "register" ? "Sign up" : "Sign in"}
          </button>
        </form>
        {mode === "login" && (
          <Link to="/forgot-password" className="mt-3 block text-right text-sm text-rose-600 hover:underline">
            Forgot Password?
          </Link>
        )}
        <button
          type="button"
          className="mt-4 w-full text-center text-sm text-rose-600"
          onClick={() => setMode(mode === "register" ? "login" : "register")}
        >
          {mode === "register" ? "Already have an account?" : "New here? Create an account"}
        </button>
        <Link to="/" className="mt-6 block text-center text-xs text-slate-500 hover:text-rose-600">
          ← Back to home
        </Link>
      </motion.div>
    </div>
  );
}
