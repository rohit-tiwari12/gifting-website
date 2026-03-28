import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import api from "../api/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [devLink, setDevLink] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/auth/forgot-password", { email });
      toast.success(data.message || "Reset link generated");
      if (data.resetLink) setDevLink(data.resetLink);
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to process request");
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
        <h1 className="text-center text-2xl font-bold text-slate-900">Forgot password</h1>
        <p className="mt-2 text-center text-sm text-slate-600">
          Enter your account email and we will generate a reset link.
        </p>
        <form onSubmit={submit} className="mt-8 space-y-4">
          <input
            required
            type="email"
            className="w-full rounded-2xl border border-rose-100 px-4 py-3 text-sm"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-slate-900 py-3 text-sm font-semibold text-white disabled:opacity-60"
          >
            {loading ? "Generating..." : "Generate reset link"}
          </button>
        </form>

        {devLink && (
          <div className="mt-4 rounded-2xl border border-rose-100 bg-rose-50 p-3 text-xs text-slate-600">
            Dev reset link:{" "}
            <a className="break-all text-rose-600 underline" href={devLink}>
              {devLink}
            </a>
          </div>
        )}

        <Link to="/auth" className="mt-6 block text-center text-xs text-slate-500 hover:text-rose-600">
          ← Back to login
        </Link>
      </motion.div>
    </div>
  );
}
