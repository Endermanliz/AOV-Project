"use client";

import { useMemo, useState } from "react";
import { EntityImage } from "@/components/EntityImage";
import { formatStatLines } from "@/lib/stats-calculator";
import type { ArcanaColor, ArcanaData } from "@/types/aov";

const COLOR_STYLES: Record<
  ArcanaColor,
  { badge: string; border: string; activeTab: string }
> = {
  Đỏ: {
    badge: "bg-rose-500/15 text-rose-400 border-rose-500/30",
    border: "hover:border-rose-500/50",
    activeTab: "bg-rose-500 text-white border-rose-500",
  },
  Tím: {
    badge: "bg-purple-500/15 text-purple-300 border-purple-500/30",
    border: "hover:border-purple-500/50",
    activeTab: "bg-purple-500 text-white border-purple-500",
  },
  Xanh: {
    badge: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    border: "hover:border-emerald-500/50",
    activeTab: "bg-emerald-500 text-slate-950 border-emerald-500",
  },
};

type ColorFilter = "All" | ArcanaColor;

const COLOR_FILTERS: { key: ColorFilter; label: string }[] = [
  { key: "All", label: "Tất cả" },
  { key: "Đỏ", label: "Ngọc Đỏ" },
  { key: "Tím", label: "Ngọc Tím" },
  { key: "Xanh", label: "Ngọc Xanh / Lục" },
];

export function ArcanaBrowser({ arcanaList }: { arcanaList: ArcanaData[] }) {
  const [selectedColor, setSelectedColor] = useState<ColorFilter>("All");

  const tier3Arcana = useMemo(
    () => arcanaList.filter((a) => a.tier === 3),
    [arcanaList]
  );

  const visibleColors: ArcanaColor[] =
    selectedColor === "All" ? ["Đỏ", "Tím", "Xanh"] : [selectedColor];

  return (
    <div className="space-y-6">
      {/* Color Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        {COLOR_FILTERS.map(({ key, label }) => {
          const active = selectedColor === key;
          const activeClass =
            key === "All"
              ? "bg-aov-gold text-slate-950 border-aov-gold"
              : COLOR_STYLES[key].activeTab;
          const count =
            key === "All"
              ? tier3Arcana.length
              : tier3Arcana.filter((a) => a.color === key).length;

          return (
            <button
              key={key}
              type="button"
              onClick={() => setSelectedColor(key)}
              className={`rounded-lg border px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition ${
                active
                  ? activeClass
                  : "border-aov-border bg-aov-surface text-slate-300 hover:border-aov-gold/50"
              }`}
            >
              {label} ({count})
            </button>
          );
        })}
      </div>

      {visibleColors.map((color) => {
        const items = tier3Arcana.filter((a) => a.color === color);
        const style = COLOR_STYLES[color];

        return (
          <section key={color} className="space-y-3">
            <div className="flex items-center gap-2">
              <span
                className={`rounded-md border px-2.5 py-0.5 text-xs font-bold ${style.badge}`}
              >
                Ngọc {color === "Xanh" ? "Xanh / Lục" : color}
              </span>
              <span className="text-xs text-slate-400">
                {items.length} loại (Cấp III)
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((a) => (
                <div
                  key={a.id}
                  className={`rounded-xl border border-aov-border bg-aov-card p-5 transition ${style.border}`}
                >
                  <div className="flex items-center gap-3">
                    <EntityImage
                      src={a.imageUrl}
                      alt={a.name}
                      kind="arcana"
                      className="h-10 w-10 rounded-lg"
                    />
                    <h2 className="font-bold text-white">{a.name}</h2>
                  </div>
                  <p className="mt-2 text-xs text-slate-400">{a.description}</p>
                  <ul className="mt-3 space-y-1 text-xs font-medium text-aov-gold">
                    {formatStatLines(a.stats).map((line) => (
                      <li key={line}>{line} / viên</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
