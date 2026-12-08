"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { EntityImage } from "@/components/EntityImage";
import type { HeroData, HeroRole, Lane } from "@/types/aov";

const ROLES: ("All" | HeroRole)[] = [
  "All",
  "Warrior",
  "Assassin",
  "Mage",
  "Marksman",
  "Tank",
  "Support",
];

const ROLE_VI: Record<string, string> = {
  All: "Tất cả",
  Warrior: "Đấu sĩ",
  Assassin: "Sát thủ",
  Mage: "Pháp sư",
  Marksman: "Xạ thủ",
  Tank: "Đỡ đòn",
  Support: "Trợ thủ",
};

const LANES: ("All" | Lane)[] = [
  "All",
  "Dark Slayer",
  "Jungle",
  "Mid",
  "Abyssal Dragon",
  "Support",
];

const LANE_VI: Record<"All" | Lane, string> = {
  All: "Tất cả đường",
  "Dark Slayer": "Đường Tà Thần (Dark Slayer)",
  Jungle: "Đi Rừng (Jungle)",
  Mid: "Đường Giữa (Mid)",
  "Abyssal Dragon": "Đường Rồng (Abyssal Dragon)",
  Support: "Trợ Thủ (Support)",
};

export function HeroesBrowser({ heroes }: { heroes: HeroData[] }) {
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<"All" | HeroRole>("All");
  const [lane, setLane] = useState<"All" | Lane>("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return heroes.filter((h) => {
      const matchesRole = role === "All" || h.roles.includes(role);
      const matchesLane =
        lane === "All" ||
        (lane === "Support"
          ? h.lanes.includes("Support") || h.roles.includes("Support")
          : h.lanes.includes(lane));
      const matchesQuery =
        !q ||
        h.name.toLowerCase().includes(q) ||
        h.title.toLowerCase().includes(q) ||
        h.lanes.some(
          (l) =>
            l.toLowerCase().includes(q) ||
            (LANE_VI[l] ?? "").toLowerCase().includes(q)
        );
      return matchesRole && matchesLane && matchesQuery;
    });
  }, [heroes, query, role, lane]);

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tên tướng, danh hiệu hoặc đường..."
              className="w-full rounded-xl border border-aov-border bg-aov-surface py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-400 focus:border-aov-gold focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {ROLES.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  role === r
                    ? "bg-aov-gold text-slate-950"
                    : "border border-aov-border bg-aov-surface text-slate-300 hover:border-aov-gold/50"
                }`}
              >
                {ROLE_VI[r]}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
          {LANES.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLane(l)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                lane === l
                  ? "bg-sky-400 text-slate-950 font-semibold"
                  : "border border-aov-border bg-aov-surface text-slate-300 hover:border-sky-400/50"
              }`}
            >
              {LANE_VI[l]}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-aov-border bg-aov-card p-8 text-center text-sm text-slate-400">
          Không tìm thấy tướng phù hợp.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((hero) => (
            <Link
              key={hero.id}
              href={`/heroes/${hero.slug}`}
              className="rounded-xl border border-aov-border bg-aov-card p-5 transition hover:border-aov-gold/50 hover:bg-aov-surface"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <EntityImage
                    src={hero.imageUrl}
                    alt={hero.name}
                    kind="hero"
                    className="h-11 w-11 rounded-lg"
                  />
                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-bold text-white">{hero.name}</h2>
                    <p className="truncate text-xs text-slate-400">{hero.title}</p>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {hero.roles.map((r) => (
                  <span
                    key={r}
                    className="rounded bg-aov-bg px-2 py-0.5 text-xs text-aov-cyan"
                  >
                    {ROLE_VI[r] ?? r}
                  </span>
                ))}
                {hero.lanes.map((l) => (
                  <span
                    key={l}
                    className="rounded bg-aov-bg px-2 py-0.5 text-xs text-slate-300"
                  >
                    {l}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
