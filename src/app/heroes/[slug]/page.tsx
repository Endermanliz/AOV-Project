import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calculator, History, Swords } from "lucide-react";
import { EntityImage } from "@/components/EntityImage";
import { getHeroBySlug } from "@/lib/data";

const SLOT_LABEL: Record<string, string> = {
  passive: "Nội tại",
  skill_1: "Chiêu 1",
  skill_2: "Chiêu 2",
  ultimate: "Chiêu cuối",
};

const CHANGE_BADGE: Record<string, string> = {
  buff: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  nerf: "bg-rose-500/15 text-rose-400 border-rose-500/30",
  adjust: "bg-amber-500/15 text-amber-400 border-amber-500/30",
};

export default async function HeroDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const hero = await getHeroBySlug(params.slug);
  if (!hero) notFound();

  const b = hero.baseStats;
  const statRows = [
    { label: "Máu tối đa", lv1: b.hp, lv15: b.hp + b.hpPerLevel * 14 },
    { label: "Năng lượng", lv1: b.mana, lv15: b.mana + b.manaPerLevel * 14 },
    { label: "Công vật lý", lv1: b.ad, lv15: b.ad + b.adPerLevel * 14 },
    { label: "Giáp", lv1: b.armor, lv15: b.armor + b.armorPerLevel * 14 },
    { label: "Giáp phép", lv1: b.magicDef, lv15: b.magicDef + b.magicDefPerLevel * 14 },
    {
      label: "Tốc đánh (%)",
      lv1: `${b.attackSpeedPct}%`,
      lv15: `${(b.attackSpeedPct + b.attackSpeedPerLevelPct * 14).toFixed(1)}%`,
    },
    { label: "Tốc chạy", lv1: b.moveSpeed, lv15: b.moveSpeed },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/heroes"
          className="inline-flex items-center gap-1.5 text-sm text-slate-300 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Quay lại danh sách tướng
        </Link>

        <Link
          href={`/simulator?hero=${hero.slug}`}
          className="inline-flex items-center gap-2 rounded-xl bg-aov-gold px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-300"
        >
          <Calculator className="h-4 w-4" /> Mô phỏng lên đồ cho {hero.name}
        </Link>
      </div>

      <section className="rounded-2xl border border-aov-border bg-aov-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <EntityImage
              src={hero.imageUrl}
              alt={hero.name}
              kind="hero"
              className="h-16 w-16 rounded-xl"
              iconClassName="h-7 w-7 text-aov-gold"
            />
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold text-white">{hero.name}</h1>
              </div>
              <p className="mt-1 text-sm text-slate-400">{hero.title}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {hero.roles.map((r) => (
                <span
                  key={r}
                  className="rounded-md bg-aov-bg px-2.5 py-1 text-xs text-aov-cyan"
                >
                  {r}
                </span>
              ))}
              {hero.lanes.map((l) => (
                <span
                  key={l}
                  className="rounded-md bg-aov-bg px-2.5 py-1 text-xs text-slate-300"
                >
                  Đường: {l}
                </span>
              ))}
              <span className="rounded-md bg-aov-bg px-2.5 py-1 text-xs text-slate-300">
                Độ khó: {hero.difficulty}/10
              </span>
            </div>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-aov-border bg-aov-card p-5 lg:col-span-1">
          <h2 className="mb-4 text-lg font-bold text-white">Thông số gốc (Lv.1 → Lv.15)</h2>
          <div className="divide-y divide-aov-border/70 text-sm">
            {statRows.map((row) => (
              <div key={row.label} className="flex items-center justify-between py-2.5">
                <span className="text-slate-300">{row.label}</span>
                <span className="font-mono text-white">
                  {row.lv1} <span className="text-slate-500">→</span>{" "}
                  <strong className="text-aov-gold">{row.lv15}</strong>
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4 lg:col-span-2">
          <h2 className="flex items-center gap-2 text-lg font-bold text-white">
            <Swords className="h-5 w-5 text-aov-gold" /> Bộ kỹ năng
          </h2>
          <div className="space-y-3">
            {hero.skills.map((skill) => (
              <div
                key={skill.slot}
                className="rounded-xl border border-aov-border bg-aov-card p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <EntityImage
                      src={skill.imageUrl}
                      alt={skill.name}
                      kind="enchantment"
                      className="h-9 w-9 rounded-lg"
                      iconClassName="h-4 w-4 text-aov-gold"
                    />
                    <span className="rounded bg-aov-gold/15 px-2 py-0.5 text-xs font-semibold text-aov-gold">
                      {SLOT_LABEL[skill.slot] ?? skill.slot}
                    </span>
                    <h3 className="font-bold text-white">{skill.name}</h3>
                  </div>
                  <div className="flex gap-3 text-xs text-slate-400">
                    <span>Hồi chiêu: {skill.cooldown}</span>
                    <span>Tiêu hao: {skill.manaCost}</span>
                  </div>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {skill.description}
                </p>
                {skill.tags.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {skill.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded bg-aov-bg px-2 py-0.5 text-[11px] text-slate-400"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-bold text-white">
          <History className="h-5 w-5 text-aov-cyan" /> Lịch sử chỉnh sửa cân bằng
        </h2>
        {hero.balanceLogs.length === 0 ? (
          <div className="rounded-xl border border-aov-border bg-aov-card p-5 text-sm text-slate-400">
            Chưa có bản ghi chỉnh sửa cân bằng nào cho tướng này.
          </div>
        ) : (
          <div className="space-y-3">
            {hero.balanceLogs.map((log) => (
              <div
                key={log.id}
                className="rounded-xl border border-aov-border bg-aov-card p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-aov-cyan">
                      {log.patchVersion}
                    </span>
                    <span
                      className={`rounded border px-2 py-0.5 text-xs font-semibold uppercase ${
                        CHANGE_BADGE[log.changeType] ?? CHANGE_BADGE.adjust
                      }`}
                    >
                      {log.changeType}
                    </span>
                    <span className="font-semibold text-white">{log.target}</span>
                  </div>
                </div>
                <p className="mt-1.5 text-sm text-slate-300">{log.summary}</p>
                <div className="mt-2 flex flex-wrap gap-3 text-xs font-mono">
                  <span className="rounded bg-rose-500/10 px-2 py-1 text-rose-300">
                    Cũ: {log.oldValue}
                  </span>
                  <span className="rounded bg-emerald-500/10 px-2 py-1 text-emerald-300">
                    Mới: {log.newValue}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
