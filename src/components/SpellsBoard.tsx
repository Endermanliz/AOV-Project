"use client";

import { useEffect, useMemo, useState } from "react";
import { Clock, Lightbulb, Search, Unlock } from "lucide-react";
import { resolveSpellCatalog } from "@/lib/randomizer";
import type { SpellData } from "@/types/aov";

export function SpellsBoard({
  initialSpells,
}: {
  initialSpells: SpellData[];
}) {
  const [spells, setSpells] = useState<SpellData[]>(initialSpells);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const needsRemoteIcons = spells.some((s) => !s.imageUrl.startsWith("http"));
    if (!needsRemoteIcons) return;

    let cancelled = false;
    fetch(
      "https://cdn.jsdelivr.net/gh/MLuc24/lien-quan-data@main/data/spells.json"
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((raw) => {
        if (cancelled || !raw) return;
        const list = Array.isArray(raw) ? raw : raw.spells || raw.data || [];
        if (!Array.isArray(list) || list.length === 0) return;

        const catalog = resolveSpellCatalog(list);
        const bySlug = new Map(catalog.map((c) => [c.slug, c]));

        setSpells((prev) =>
          prev.map((sp) => {
            const matched = bySlug.get(sp.slug);
            if (!matched) return sp;
            return {
              ...sp,
              name: matched.name || sp.name,
              imageUrl: matched.imageUrl || sp.imageUrl,
              cooldown: matched.cooldown || sp.cooldown,
              description: matched.description || sp.description,
            };
          })
        );
      })
      .catch(() => {
        // Keep local fallback icons
      });

    return () => {
      cancelled = true;
    };
  }, [spells]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return spells;
    return spells.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        (s.tip && s.tip.toLowerCase().includes(q))
    );
  }, [spells, query]);

  return (
    <div className="space-y-6">
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm phép bổ trợ hoặc tác dụng..."
          className="w-full rounded-xl border border-aov-border bg-aov-surface py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-400 focus:border-[#eab308] focus:outline-none"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((spell) => {
          const fallbackSrc =
            spell.slug === "dich-chuyen" || spell.slug === "ma-chung-hac-am"
              ? `/images/spells/${spell.slug}.png`
              : `/images/spells/${spell.slug}.svg`;
          return (
            <article
              key={spell.slug}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[#eab308]/30 bg-[#0a0f18] p-5 transition hover:border-[#eab308]/60"
            >
              <div className="flex items-start gap-4">
                <img
                  src={spell.imageUrl}
                  alt={spell.name}
                  onError={(e) => {
                    if (e.currentTarget.src !== fallbackSrc) {
                      e.currentTarget.src = fallbackSrc;
                    }
                  }}
                  className="h-16 w-16 shrink-0 rounded-xl border-2 border-[#eab308]/50 bg-[#0f1624] object-cover shadow"
                />

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-lg font-extrabold text-white">
                      {spell.name}
                    </h2>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="inline-flex items-center gap-1 rounded-md border border-[#eab308]/40 bg-[#eab308]/10 px-2 py-0.5 font-bold text-[#eab308]">
                        <Clock className="h-3 w-3" /> {spell.cooldown}
                      </span>
                      {spell.unlockLevel !== undefined && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 font-semibold text-sky-300">
                          <Unlock className="h-3 w-3" /> Mở khóa: Lv.
                          {spell.unlockLevel}
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-300">
                    {spell.description}
                  </p>
                </div>
              </div>

              {spell.tip && (
                <div className="flex items-start gap-2 rounded-xl border border-slate-800 bg-[#0f1624] px-3.5 py-2.5 text-xs text-slate-300">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#eab308]" />
                  <span>
                    <strong className="text-[#eab308]">Mẹo dùng:</strong>{" "}
                    {spell.tip}
                  </span>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
