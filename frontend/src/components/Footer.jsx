import { Link } from "react-router-dom";
import { Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-rose-100 bg-white/90">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-12 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div>
          <p className="font-semibold text-slate-900">AKSA Blooms</p>
          <p className="mt-1 max-w-md text-sm text-slate-600">
            Premium flowers, curated gifts, and bespoke bouquets — delivered with care.
          </p>
        </div>
        <div className="flex flex-wrap gap-4 text-sm text-slate-600">
          <Link to="/shop" className="hover:text-rose-600">
            Shop
          </Link>
          <Link to="/bouquet-builder" className="hover:text-rose-600">
            Builder
          </Link>
          <a href="mailto:hello@aksablooms.com" className="hover:text-rose-600">
            Contact
          </a>
        </div>
        <p className="flex items-center gap-1 text-xs text-slate-500">
          Crafted with <Heart size={12} className="text-rose-500" /> for celebrations
        </p>
      </div>
    </footer>
  );
}
