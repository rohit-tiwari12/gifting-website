import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import api from "../api/client";

export default function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (password.length < 6) return toast.error("Password must be at least 6 characters");
    if (password !== confirm) return toast.error("Passwords do not match");
    setLoading(true);
    try {
      await api.post("/auth/reset-password", { token, password });
      toast.success("Password reset successful");
      navigate("/auth");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not reset password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl border border-rose-100 bg-white p-8 shadow-soft"
      >
        <h1 className="text-center text-2xl font-bold text-slate-900">Reset password</h1>
        <p className="mt-2 text-center text-sm text-slate-600">
          Choose a strong new password for your account.
        </p>
        <form onSubmit={submit} className="mt-8 space-y-4">
          <input
            required
            type="password"
            className="w-full rounded-2xl border border-rose-100 px-4 py-3 text-sm"
            placeholder="New password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <input
            required
            type="password"
            className="w-full rounded-2xl border border-rose-100 px-4 py-3 text-sm"
            placeholder="Confirm password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-slate-900 py-3 text-sm font-semibold text-white disabled:opacity-60"
          >
            {loading ? "Saving..." : "Reset password"}
          </button>
        </form>
        <Link to="/auth" className="mt-6 block text-center text-xs text-slate-500 hover:text-rose-600">
          ← Back to login
        </Link>
      </motion.div>
    </div>
  );
}
