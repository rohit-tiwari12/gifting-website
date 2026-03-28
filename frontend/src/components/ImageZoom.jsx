import { useState } from "react";
import { motion } from "framer-motion";

export default function ImageZoom({ src, alt }) {
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const [hover, setHover] = useState(false);

  return (
    <div
      className="relative aspect-square overflow-hidden rounded-3xl border border-rose-100 bg-rose-50"
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        setPos({ x, y });
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <motion.img
        src={src}
        alt={alt}
        className="h-full w-full object-cover"
        animate={{
          scale: hover ? 1.35 : 1,
          transformOrigin: `${pos.x}% ${pos.y}%`,
        }}
        transition={{ type: "spring", stiffness: 120, damping: 18 }}
      />
    </div>
  );
}
