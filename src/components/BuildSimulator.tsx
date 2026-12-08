"use client";

import { useMemo, useState } from "react";
import { RotateCcw, Sparkles, X } from "lucide-react";
import { EntityImage } from "@/components/EntityImage";
import type {
  ArcanaData,
  EnchantmentData,
  HeroData,
  ItemData,
} from "@/types/aov";
import { calculateHeroStats } from "@/lib/stats-calculator";

interface BuildSimulatorProps {
  heroes: HeroData[];
  items: ItemData[];
  arcana: ArcanaData[];
  enchantments: EnchantmentData[];
  initialHeroSlug?: string;
}

export function BuildSimulator({
  heroes,
  items,
  arcana,
  enchantments,
  initialHeroSlug,
}: BuildSimulatorProps) {
  const defaultHero =
    heroes.find((h) => h.slug === initialHeroSlug) ?? heroes[0];

  const [heroSlug, setHeroSlug] = useState(defaultHero?.slug ?? "");
  const [level, setLevel] = useState(15);
  const [selectedItemSlugs, setSelectedItemSlugs] = useState<string[]>([]);

  const byTierDesc = (a: ArcanaData, b: ArcanaData) => b.tier - a.tier;
  const redArcana = arcana.filter((a) => a.color === "Đỏ").sort(byTierDesc);
  const purpleArcana = arcana.filter((a) => a.color === "Tím").sort(byTierDesc);
  const greenArcana = arcana.filter((a) => a.color === "Xanh").sort(byTierDesc);

  const [redSlug, setRedSlug] = useState(redArcana[0]?.slug ?? "");
  const [purpleSlug, setPurpleSlug] = useState(purpleArcana[0]?.slug ?? "");
  const [greenSlug, setGreenSlug] = useState(greenArcana[0]?.slug ?? "");

  const mainEnchantments = enchantments.filter((e) => e.isMain);
  const [mainEnchSlug, setMainEnchSlug] = useState(mainEnchantments[0]?.slug ?? "");

  const selectedHero =
    heroes.find((h) => h.slug === heroSlug) ?? heroes[0];

  const selectedItems = useMemo(
    () =>
      selectedItemSlugs
        .map((slug) => items.find((i) => i.slug === slug))
        .filter((i): i is ItemData => Boolean(i)),
    [selectedItemSlugs, items]
  );

  const selectedEnchantment = mainEnchantments.find(
    (e) => e.slug === mainEnchSlug
  );

  const computed = useMemo(() => {
    if (!selectedHero) return null;
    const arcanaSelections = [redSlug, purpleSlug, greenSlug]
      .map((slug) => arcana.find((a) => a.slug === slug))
      .filter((a): a is ArcanaData => Boolean(a))
      .map((a) => ({ arcana: a, count: 10 }));

    return calculateHeroStats(
      selectedHero,
      level,
      selectedItems,
      arcanaSelections
    );
  }, [selectedHero, level, selectedItems, redSlug, purpleSlug, greenSlug, arcana]);

  function addItem(slug: string) {
    if (selectedItemSlugs.length >= 6) return;
    setSelectedItemSlugs((prev) => [...prev, slug]);
  }

  function removeItemAt(index: number) {
    setSelectedItemSlugs((prev) => prev.filter((_, idx) => idx !== index));
  }

  function resetAll() {
    setLevel(15);
    setSelectedItemSlugs([]);
  }

  if (!selectedHero || !computed) {
    return (
      <div className="rounded-xl border border-aov-border bg-aov-card p-6 text-slate-400">
        Chưa có dữ liệu tướng để mô phỏng.
      </div>
    );
  }

  const statDisplay = [
    { label: "Máu tối đa", value: computed.hp, color: "text-emerald-400" },
    { label: "Năng lượng", value: computed.mana, color: "text-sky-400" },
    { label: "Công vật lý", value: computed.ad, color: "text-orange-400" },
    { label: "Công phép", value: computed.ap, color: "text-purple-400" },
    { label: "Giáp", value: computed.armor, color: "text-amber-300" },
    { label: "Giáp phép", value: computed.magicDef, color: "text-indigo-300" },
    {
      label: "Tốc đánh",
      value: `${computed.attackSpeedPct}%`,
      color: "text-yellow-300",
    },
    {
      label: "Tỷ lệ chí mạng",
      value: `${computed.critChancePct}%`,
      color: "text-rose-400",
    },
    {
      label: "Giảm hồi chiêu (tối đa 40%)",
      value: `${computed.cooldownReductionPct}%`,
      color: "text-cyan-400",
    },
    { label: "Tốc chạy", value: computed.moveSpeed, color: "text-white" },
    {
      label: "Xuyên giáp / Xuyên phép",
      value: `${computed.armorPierce} / ${computed.magicPierce}`,
      color: "text-slate-200",
    },
    {
      label: "Hút máu / Hút máu phép",
      value: `${computed.lifeStealPct}% / ${computed.magicLifeStealPct}%`,
      color: "text-rose-300",
    },
    {
      label: "Hồi máu / Hồi mana (5s)",
      value: `+${computed.hpRegen5s} / +${computed.manaRegen5s}`,
      color: "text-teal-300",
    },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <section className="rounded-2xl border border-aov-border bg-aov-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-white">1. Chọn Tướng & Cấp độ</h2>
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1.5 rounded-lg border border-aov-border px-3 py-1.5 text-xs text-slate-300 hover:border-aov-gold"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Đặt lại đồ
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs text-slate-400">Tướng</label>
              <select
                value={heroSlug}
                onChange={(e) => setHeroSlug(e.target.value)}
                className="w-full rounded-xl border border-aov-border bg-aov-surface px-3 py-2.5 text-sm text-white focus:border-aov-gold focus:outline-none"
              >
                {heroes.map((h) => (
                  <option key={h.slug} value={h.slug}>
                    {h.name} ({h.roles.join(", ")})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 flex justify-between text-xs text-slate-400">
                <span>Cấp độ tướng</span>
                <span className="font-bold text-aov-gold">Lv.{level}</span>
              </label>
              <input
                type="range"
                min={1}
                max={15}
                value={level}
                onChange={(e) => setLevel(Number(e.target.value))}
                className="mt-2 w-full accent-amber-400"
              />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-aov-border bg-aov-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">
              2. Trang bị ({selectedItems.length}/6 ô)
            </h2>
            <span className="text-xs font-semibold text-aov-gold">
              Tổng vàng: {computed.totalGoldCost.toLocaleString("vi-VN")}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => {
              const item = selectedItems[idx];
              return item ? (
                <div
                  key={`${item.slug}-${idx}`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-aov-gold/40 bg-aov-surface px-2.5 py-2"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <EntityImage
                      src={item.imageUrl}
                      alt={item.name}
                      kind="item"
                      className="h-8 w-8 rounded-md"
                      iconClassName="h-4 w-4 text-aov-gold"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-white">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-aov-gold">{item.price}g</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItemAt(idx)}
                    aria-label={`Bỏ ${item.name}`}
                    className="rounded p-1 text-slate-400 hover:bg-aov-bg hover:text-rose-400"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <div
                  key={`empty-${idx}`}
                  className="flex h-12 items-center justify-center rounded-xl border border-dashed border-aov-border text-xs text-slate-500"
                >
                  Ô trống {idx + 1}
                </div>
              );
            })}
          </div>

          <div>
            <div className="mb-2 text-xs text-slate-400">
              Bấm vào trang bị để lắp vào ô trống:
            </div>
            <div className="flex flex-wrap gap-2">
              {items.map((item) => (
                <button
                  key={item.slug}
                  type="button"
                  disabled={selectedItemSlugs.length >= 6}
                  onClick={() => addItem(item.slug)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-aov-border bg-aov-bg px-2.5 py-1.5 text-xs text-slate-200 transition hover:border-aov-cyan disabled:opacity-40"
                >
                  <EntityImage
                    src={item.imageUrl}
                    alt={item.name}
                    kind="item"
                    className="h-5 w-5 rounded"
                    iconClassName="h-3 w-3 text-aov-cyan"
                  />
                  <span>{item.name}</span>
                  <span className="text-aov-gold">({item.price})</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-aov-border bg-aov-card p-5 space-y-4">
          <h2 className="text-lg font-bold text-white">
            3. Bảng ngọc (10 viên mỗi màu) & Phù hiệu chính
          </h2>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs text-rose-400">Ngọc Đỏ (x10)</label>
              <select
                value={redSlug}
                onChange={(e) => setRedSlug(e.target.value)}
                className="w-full rounded-xl border border-aov-border bg-aov-surface px-3 py-2 text-xs text-white"
              >
                {redArcana.map((a) => (
                  <option key={a.slug} value={a.slug}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs text-purple-300">Ngọc Tím (x10)</label>
              <select
                value={purpleSlug}
                onChange={(e) => setPurpleSlug(e.target.value)}
                className="w-full rounded-xl border border-aov-border bg-aov-surface px-3 py-2 text-xs text-white"
              >
                {purpleArcana.map((a) => (
                  <option key={a.slug} value={a.slug}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs text-emerald-400">Ngọc Xanh (x10)</label>
              <select
                value={greenSlug}
                onChange={(e) => setGreenSlug(e.target.value)}
                className="w-full rounded-xl border border-aov-border bg-aov-surface px-3 py-2 text-xs text-white"
              >
                {greenArcana.map((a) => (
                  <option key={a.slug} value={a.slug}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs text-aov-gold">
              <Sparkles className="h-3.5 w-3.5" /> Phù hiệu chính
            </label>
            <select
              value={mainEnchSlug}
              onChange={(e) => setMainEnchSlug(e.target.value)}
              className="w-full rounded-xl border border-aov-border bg-aov-surface px-3 py-2 text-sm text-white"
            >
              {mainEnchantments.map((e) => (
                <option key={e.slug} value={e.slug}>
                  [{e.realm}] {e.name}
                </option>
              ))}
            </select>
            {selectedEnchantment && (
              <p className="mt-2 text-xs text-slate-300">
                {selectedEnchantment.effect}
              </p>
            )}
          </div>
        </section>
      </div>

      <aside className="h-fit rounded-2xl border border-aov-gold/40 bg-aov-card p-5 lg:sticky lg:top-20">
        <div className="border-b border-aov-border pb-3">
          <div className="text-xs text-aov-cyan">Tổng hợp chỉ số thực tế</div>
          <h2 className="text-xl font-bold text-white">
            {selectedHero.name} • Lv.{level}
          </h2>
        </div>

        <div className="divide-y divide-aov-border/60 text-sm">
          {statDisplay.map((row) => (
            <div key={row.label} className="flex items-center justify-between py-2.5">
              <span className="text-slate-300">{row.label}</span>
              <span className={`font-mono font-bold ${row.color}`}>{row.value}</span>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
