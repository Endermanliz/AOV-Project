"use client";

import { useMemo, useState } from "react";
import { Clock, Layers, Sparkles } from "lucide-react";
import { EntityImage } from "@/components/EntityImage";
import type { EnchantmentData, EnchantmentRealm } from "@/types/aov";

const REALMS: EnchantmentRealm[] = [
  "Tháp Quang Minh",
  "Vực Hỗn Mang",
  "Thành Khởi Nguyên",
  "Rừng Nguyên Sinh",
];

const REALM_META: Record<
  EnchantmentRealm,
  { badge: string; ring: string; activeTab: string; hint: string }
> = {
  "Tháp Quang Minh": {
    badge: "border-amber-500/40 bg-amber-500/10 text-amber-300",
    ring: "border-amber-400 bg-amber-500/15 shadow-[0_0_0_1px_rgba(251,191,36,0.4)]",
    activeTab: "border-amber-400 bg-amber-500/15 text-amber-300",
    hint: "Thích hợp cho Xạ thủ, Pháp sư cấu rỉa & dồn sát thương.",
  },
  "Vực Hỗn Mang": {
    badge: "border-rose-500/40 bg-rose-500/10 text-rose-300",
    ring: "border-rose-400 bg-rose-500/15 shadow-[0_0_0_1px_rgba(251,113,133,0.4)]",
    activeTab: "border-rose-400 bg-rose-500/15 text-rose-300",
    hint: "Thích hợp cho Đấu sĩ, Sát thủ lao vào sốc sát thương.",
  },
  "Thành Khởi Nguyên": {
    badge: "border-sky-500/40 bg-sky-500/10 text-sky-300",
    ring: "border-sky-400 bg-sky-500/15 shadow-[0_0_0_1px_rgba(56,189,248,0.4)]",
    activeTab: "border-sky-400 bg-sky-500/15 text-sky-300",
    hint: "Thiên về phép bổ trợ, bảo mệnh và tối ưu lượng vàng.",
  },
  "Rừng Nguyên Sinh": {
    badge: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
    ring: "border-emerald-400 bg-emerald-500/15 shadow-[0_0_0_1px_rgba(52,211,153,0.4)]",
    activeTab: "border-emerald-400 bg-emerald-500/15 text-emerald-300",
    hint: "Thích hợp cho Đỡ đòn, Trợ thủ chống chịu & khống chế.",
  },
};

export function EnchantmentsBoard({
  enchantments,
}: {
  enchantments: EnchantmentData[];
}) {
  const [activeRealm, setActiveRealm] = useState<EnchantmentRealm | "All">("All");
  const [selectedSlug, setSelectedSlug] = useState<string>(
    enchantments[0]?.slug ?? ""
  );

  // Selected loadout preview per level (1, 2, 3) for quick comparison
  const [loadoutByLevel, setLoadoutByLevel] = useState<
    Partial<Record<1 | 2 | 3, EnchantmentData>>
  >(() => {
    const first = enchantments[0];
    if (!first) return {};
    const sameRealm = enchantments.filter((e) => e.realm === first.realm);
    return {
      1: sameRealm.find((e) => e.slotLevel === 1),
      2: sameRealm.find((e) => e.slotLevel === 2),
      3: sameRealm.find((e) => e.slotLevel === 3),
    };
  });

  const visibleRealms = useMemo(
    () => (activeRealm === "All" ? REALMS : [activeRealm]),
    [activeRealm]
  );

  const selected = useMemo(
    () =>
      enchantments.find((e) => e.slug === selectedSlug) ?? enchantments[0] ?? null,
    [enchantments, selectedSlug]
  );

  function handleSelect(ench: EnchantmentData) {
    setSelectedSlug(ench.slug);
    setLoadoutByLevel((prev) => ({
      ...prev,
      [ench.slotLevel]: ench,
    }));
  }

  return (
    <div className="space-y-5">
      {/* Compact filter bar for 4 realms */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveRealm("All")}
          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
            activeRealm === "All"
              ? "border-aov-gold bg-aov-gold text-slate-950"
              : "border-aov-border bg-aov-surface text-slate-300 hover:border-aov-gold/50"
          }`}
        >
          Tất cả 4 nhánh ({enchantments.length})
        </button>
        {REALMS.map((realm) => {
          const count = enchantments.filter((e) => e.realm === realm).length;
          const active = activeRealm === realm;
          return (
            <button
              key={realm}
              type="button"
              onClick={() => setActiveRealm(realm)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? REALM_META[realm].activeTab
                  : "border-aov-border bg-aov-surface text-slate-300 hover:border-slate-500"
              }`}
            >
              {realm} ({count})
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Compact option grids grouped by realm and tier */}
        <div className="space-y-4 lg:col-span-7">
          {visibleRealms.map((realm) => {
            const realmList = enchantments.filter((e) => e.realm === realm);
            const meta = REALM_META[realm];

            return (
              <section
                key={realm}
                className="rounded-2xl border border-aov-border bg-aov-card p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`rounded-md border px-2.5 py-0.5 text-xs font-bold ${meta.badge}`}
                  >
                    {realm}
                  </span>
                  <span className="text-[11px] text-slate-400">{meta.hint}</span>
                </div>

                <div className="space-y-2.5">
                  {([1, 2, 3] as const).map((lvl) => {
                    const tierItems = realmList.filter((e) => e.slotLevel === lvl);
                    if (tierItems.length === 0) return null;

                    return (
                      <div
                        key={lvl}
                        className="flex flex-col gap-1.5 sm:flex-row sm:items-center"
                      >
                        <div className="w-24 shrink-0 text-[11px] font-semibold text-slate-400">
                          {lvl === 3 ? "Cấp 3 (Chính)" : `Cấp ${lvl} (Phụ)`}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {tierItems.map((ench) => {
                            const isSelected = selected?.slug === ench.slug;
                            return (
                              <button
                                key={ench.id}
                                type="button"
                                onClick={() => handleSelect(ench)}
                                className={`inline-flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left transition ${
                                  isSelected
                                    ? meta.ring
                                    : "border-aov-border bg-aov-bg hover:border-slate-500"
                                }`}
                              >
                                <EntityImage
                                  src={ench.imageUrl}
                                  alt={ench.name}
                                  kind="enchantment"
                                  className="h-7 w-7 rounded-md"
                                  iconClassName="h-3.5 w-3.5 text-aov-gold"
                                />
                                <span className="text-xs font-medium text-white">
                                  {ench.name}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        {/* Right: Sticky detail panel + active 3-slot loadout */}
        <aside className="space-y-4 lg:col-span-5 lg:sticky lg:top-20 lg:h-fit">
          {selected ? (
            <div className="rounded-2xl border border-aov-gold/40 bg-aov-card p-5 space-y-4">
              <div className="flex items-start gap-4">
                <EntityImage
                  src={selected.imageUrl}
                  alt={selected.name}
                  kind="enchantment"
                  className="h-16 w-16 rounded-xl"
                  iconClassName="h-7 w-7 text-aov-gold"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded border px-2 py-0.5 text-[11px] font-bold ${
                        REALM_META[selected.realm].badge
                      }`}
                    >
                      {selected.realm}
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                        selected.isMain
                          ? "bg-aov-gold/15 text-aov-gold"
                          : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      {selected.isMain
                        ? "Phù hiệu chính (Cấp 3)"
                        : `Phù hiệu phụ (Cấp ${selected.slotLevel})`}
                    </span>
                  </div>
                  <h2 className="mt-2 text-xl font-bold text-white">
                    {selected.name}
                  </h2>
                  {selected.cooldown && selected.cooldown !== "0s" && (
                    <div className="mt-1 inline-flex items-center gap-1 text-xs text-aov-cyan">
                      <Clock className="h-3.5 w-3.5" />
                      <span>Cơ chế / Hồi: {selected.cooldown}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-aov-border bg-aov-bg p-4">
                <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-aov-gold">
                  <Sparkles className="h-3.5 w-3.5" /> Mô tả chi tiết
                </div>
                <p className="text-sm leading-relaxed text-slate-200">
                  {selected.effect}
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-aov-border bg-aov-card p-5 text-sm text-slate-400">
              Chọn một phù hiệu ở bảng bên trái để xem mô tả chi tiết.
            </div>
          )}

          {/* Quick 3-tier combination preview */}
          <div className="rounded-2xl border border-aov-border bg-aov-card p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-300">
              <Layers className="h-4 w-4 text-aov-cyan" /> Bộ 3 tầng vừa chọn
            </div>
            <div className="space-y-2">
              {([1, 2, 3] as const).map((lvl) => {
                const picked = loadoutByLevel[lvl];
                return (
                  <button
                    key={lvl}
                    type="button"
                    disabled={!picked}
                    onClick={() => picked && setSelectedSlug(picked.slug)}
                    className="flex w-full items-center gap-3 rounded-xl border border-aov-border/80 bg-aov-bg p-2.5 text-left transition hover:border-aov-gold/50 disabled:opacity-50"
                  >
                    <EntityImage
                      src={picked?.imageUrl}
                      alt={picked?.name ?? `Cấp ${lvl}`}
                      kind="enchantment"
                      className="h-8 w-8 rounded-md"
                      iconClassName="h-4 w-4 text-slate-500"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] text-slate-400">
                        {lvl === 3 ? "Cấp 3 (Chính)" : `Cấp ${lvl} (Phụ)`}
                      </div>
                      <div className="truncate text-xs font-semibold text-white">
                        {picked ? `${picked.name} (${picked.realm})` : "Chưa chọn"}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
