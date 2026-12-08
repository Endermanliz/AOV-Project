import Link from "next/link";
import {
  Calculator,
  Database,
  Dices,
  Gem,
  Shield,
  Sparkles,
  Swords,
} from "lucide-react";
import {
  getArcana,
  getDataSourceMode,
  getEnchantments,
  getHeroes,
  getItems,
  getLatestPatch,
  getPatchDrafts,
} from "@/lib/data";

export default async function HomePage() {
  const [mode, patch, heroes, items, arcana, enchantments, drafts] =
    await Promise.all([
      getDataSourceMode(),
      getLatestPatch(),
      getHeroes(),
      getItems(),
      getArcana(),
      getEnchantments(),
      getPatchDrafts(),
    ]);

  const pendingDrafts = drafts.filter((d) => d.status === "pending").length;

  const cards = [
    {
      href: "/heroes",
      title: "Tướng & Kỹ năng",
      badge: `${heroes.length} mục`,
      desc: "Thông số gốc theo cấp, bộ chiêu thức & lịch sử buff/nerf.",
      icon: Swords,
      accent: "text-aov-gold",
    },
    {
      href: "/items",
      title: "Trang bị",
      badge: `${items.length} mục`,
      desc: "Chỉ số Công, Phép, Thủ, Tốc chạy, Đi rừng & Trợ thủ.",
      icon: Shield,
      accent: "text-aov-cyan",
    },
    {
      href: "/arcana",
      title: "Bảng ngọc",
      badge: `${arcana.filter((a) => a.tier === 3).length} mục`,
      desc: "Ngọc Đỏ, Tím, Xanh cấp III chuẩn hóa theo từng chất tướng.",
      icon: Gem,
      accent: "text-rose-400",
    },
    {
      href: "/enchantments",
      title: "Phù hiệu",
      badge: `${enchantments.length} mục`,
      desc: "4 thế lực: Tháp Quang Minh, Vực Hỗn Mang, Thành Khởi Nguyên, Rừng.",
      icon: Sparkles,
      accent: "text-emerald-400",
    },
    {
      href: "/random",
      title: "Random Toàn Bộ",
      badge: "Team 5 / 2 Đội",
      desc: "Quay ngẫu nhiên hoặc tối ưu Tướng, Trang bị, Phù hiệu & Bảng ngọc.",
      icon: Dices,
      accent: "text-amber-300",
    },
  ];

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-aov-border bg-gradient-to-br from-aov-card via-aov-surface to-aov-bg p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-aov-gold/30 bg-aov-gold/10 px-3 py-1 text-xs font-medium text-aov-gold">
              <span>Phiên bản {patch.version}</span>
              <span>•</span>
              <span>
                {mode === "postgresql"
                  ? "PostgreSQL Connected"
                  : "Local Preview Mode (Chưa kết nối DB)"}
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-4xl">
              Cơ sở dữ liệu Liên Quân Mobile{" "}
              <span className="text-aov-gold">tự cập nhật theo Patch</span>
            </h1>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Kiến trúc Source of Truth với Prisma + PostgreSQL, bộ tính chỉ số
              thời gian thực và pipeline GitHub Actions + AI tự động bóc tách
              Patch Note từ Garena chờ duyệt 1-click.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/random"
              className="inline-flex items-center gap-2 rounded-xl bg-aov-gold px-4 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-aov-gold/20 transition hover:bg-amber-300"
            >
              <Dices className="h-4 w-4" />
              🎲 Random Toàn Bộ
            </Link>
            <Link
              href="/simulator"
              className="inline-flex items-center gap-2 rounded-xl border border-aov-gold/60 bg-aov-gold/15 px-4 py-2.5 text-sm font-semibold text-aov-gold transition hover:bg-aov-gold hover:text-slate-950"
            >
              <Calculator className="h-4 w-4" />
              Mở Bộ Tính Chỉ Số
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-xl border border-aov-border bg-aov-surface px-4 py-2.5 text-sm font-semibold text-slate-100 transition hover:border-aov-cyan/60"
            >
              <Database className="h-4 w-4 text-aov-cyan" />
              Patch Drafts ({pendingDrafts})
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map(({ href, title, badge, desc, icon: Icon, accent }) => (
          <Link
            key={href}
            href={href}
            className="group rounded-xl border border-aov-border bg-aov-card p-5 transition hover:border-aov-gold/50 hover:bg-aov-surface"
          >
            <div className="flex items-center justify-between">
              <Icon className={`h-6 w-6 ${accent}`} />
              <span className="rounded-md bg-aov-bg px-2.5 py-0.5 text-xs font-semibold text-slate-300">
                {badge}
              </span>
            </div>
            <h2 className="mt-4 text-lg font-semibold text-white group-hover:text-aov-gold">
              {title}
            </h2>
            <p className="mt-1 text-sm text-slate-400">{desc}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
