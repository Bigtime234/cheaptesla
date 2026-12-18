
"use client";
import { useEffect, useState } from "react";

export default function TslaTicker() {
  const [q, setQ] = useState<{ price: number; change: number } | null>(null);

  useEffect(() => {
    const load = () =>
      fetch("/api/tsla")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => d && setQ(d))
        .catch(() => {});
    load();
    const id = setInterval(load, 60000);
    return () => clearInterval(id);
  }, []);

  if (!q) return null;
  const up = q.change >= 0;

  return (
    <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-black/70 px-5 py-2 text-sm text-white backdrop-blur">
      <span className="tracking-[0.2em] text-white/60">TSLA</span>
      <span className="font-medium tabular-nums">${q.price.toFixed(2)}</span>
      <span className={`tabular-nums ${up ? "text-emerald-400" : "text-red-400"}`}>
        {up ? "▲" : "▼"} {Math.abs(q.change).toFixed(2)}%
      </span>
    </div>
  );
}