"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { EntityImage } from "@/components/EntityImage";
import type { ItemCategory, ItemData } from "@/types/aov";
import { formatStatLines } from "@/lib/stats-calculator";

const CATEGORIES: ("All" | ItemCategory)[] = [
  "All",
  "Phụ trợ",
  "Tốc chạy",
  "Công",
  "Phép",
  "Thủ",
  "Đi rừng",
];

const TIERS = [
  { label: "Tất cả cấp", value: 0 },
  { label: "Cấp 1", value: 1 },
  { label: "Cấp 2", value: 2 },
  { label: "Cấp 3", value: 3 },
];

export function ItemsBrowser({ items }: { items: ItemData[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"All" | ItemCategory>("All");
  const [tier, setTier] = useState<number>(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesCat = category === "All" || item.category === category;
      const matchesTier = tier === 0 || item.tier === tier;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.passives.some((p) => p.toLowerCase().includes(q));
      return matchesCat && matchesTier && matchesQuery;
    });
  }, [items, query, category, tier]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tên trang bị hoặc nội tại..."
              className="w-full rounded-xl border border-aov-border bg-aov-surface py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-400 focus:border-aov-gold focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {TIERS.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setTier(t.value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  tier === t.value
                    ? "bg-aov-gold text-slate-950 font-bold"
                    : "border border-aov-border bg-aov-surface text-slate-300 hover:border-aov-gold/50"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                category === c
                  ? "bg-aov-cyan text-slate-950"
                  : "border border-aov-border bg-aov-surface text-slate-300 hover:border-aov-cyan/50"
              }`}
            >
              {c === "All" ? "Tất cả" : c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => {
          const statLines = formatStatLines(item.stats);
          return (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-xl border border-aov-border bg-aov-card p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <EntityImage
                      src={item.imageUrl}
                      alt={item.name}
                      kind="item"
                      className="h-11 w-11 rounded-lg"
                    />
                    <div className="min-w-0">
                      <h2 className="truncate text-base font-bold text-white">{item.name}</h2>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-aov-cyan">
                          {item.category}
                        </span>
                        <span className="rounded bg-aov-cyan/15 px-1.5 py-0.5 text-[10px] font-semibold text-aov-cyan">
                          Cấp {item.tier}
                        </span>
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 rounded bg-aov-gold/15 px-2 py-0.5 text-xs font-bold text-aov-gold">
                    {item.price} vàng
                  </span>
                </div>

                {statLines.length > 0 && (
                  <ul className="mt-3 space-y-1 text-xs text-emerald-300">
                    {statLines.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                )}

                {item.passives.length > 0 && (
                  <div className="mt-3 space-y-1.5 border-t border-aov-border/70 pt-3 text-xs leading-relaxed text-slate-300">
                    {item.passives.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                )}
              </div>

              {item.buildsFrom.length > 0 && (
                <div className="mt-4 text-[11px] text-slate-400">
                  Ghép từ: {item.buildsFrom.join(" + ")}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
