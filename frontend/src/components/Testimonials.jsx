import { motion } from "framer-motion";
import { Quote } from "lucide-react";

const items = [
  {
    name: "Priya S.",
    city: "Mumbai",
    text: "The bouquet looked even better than the photos. Same-day delivery saved our anniversary!",
  },
  {
    name: "Rahul K.",
    city: "Bengaluru",
    text: "Custom builder is brilliant — we added orchids and a luxury wrap. Premium packaging.",
  },
  {
    name: "Ananya M.",
    city: "Delhi",
    text: "Ordered a gift combo for my mom. Flawless checkout and Razorpay worked smoothly.",
  },
];

export default function Testimonials() {
  return (
    <section className="mt-24">
      <h2 className="text-center text-3xl font-bold text-slate-900">Loved by customers</h2>
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {items.map((t, i) => (
          <motion.div
            key={t.name}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
            className="glass relative rounded-3xl p-6 shadow-sm"
          >
            <Quote className="absolute right-4 top-4 text-rose-200" size={40} />
            <p className="text-slate-700">{t.text}</p>
            <p className="mt-4 text-sm font-semibold text-slate-900">
              {t.name} <span className="font-normal text-slate-500">· {t.city}</span>
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
