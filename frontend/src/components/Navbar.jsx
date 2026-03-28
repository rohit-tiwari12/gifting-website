import { Link, NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { Menu, ShoppingBag, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const links = [
  { to: "/", label: "Home" },
  { to: "/shop", label: "Shop" },
  { to: "/bouquet-builder", label: "Bouquet Builder" },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-rose-100/80 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2">
          <motion.span
            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-400 to-rose-600 text-white shadow-soft"
            whileHover={{ scale: 1.05 }}
          >
            <Sparkles size={20} />
          </motion.span>
          <div>
            <p className="text-lg font-bold tracking-tight text-slate-900">AKSA Blooms</p>
            <p className="text-xs text-rose-500">Gifts · Flowers · Moments</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `text-sm font-medium transition ${isActive ? "text-rose-600" : "text-slate-600 hover:text-rose-500"}`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            to="/cart"
            className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-rose-100 bg-white shadow-sm"
          >
            <ShoppingBag size={20} className="text-rose-600" />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>
          {user ? (
            <>
              <Link
                to={user.role === "ADMIN" ? "/admin" : "/account"}
                className="hidden rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-soft md:inline-block"
              >
                {user.role === "ADMIN" ? "Admin" : "Account"}
              </Link>
              <button
                type="button"
                onClick={logout}
                className="hidden text-sm font-medium text-slate-600 hover:text-rose-600 md:inline"
              >
                Log out
              </button>
            </>
          ) : (
            <Link
              to="/auth"
              className="hidden rounded-2xl bg-gradient-to-r from-rose-500 to-rose-600 px-5 py-2 text-sm font-semibold text-white shadow-soft md:inline-block"
            >
              Sign in
            </Link>
          )}

          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-rose-100 md:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {open && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="border-t border-rose-100 bg-white px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-3">
            {links.map((l) => (
              <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="py-2 font-medium">
                {l.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link to={user.role === "ADMIN" ? "/admin" : "/account"} onClick={() => setOpen(false)}>
                  Dashboard
                </Link>
                <button type="button" onClick={() => { logout(); setOpen(false); }}>
                  Log out
                </button>
              </>
            ) : (
              <Link to="/auth" onClick={() => setOpen(false)}>
                Sign in
              </Link>
            )}
          </div>
        </motion.div>
      )}
    </header>
  );
}
