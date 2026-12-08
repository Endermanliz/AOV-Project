import { getArcana, getEnchantments, getHeroes, getItems } from "@/lib/data";
import { BuildSimulator } from "@/components/BuildSimulator";

export default async function SimulatorPage({
  searchParams,
}: {
  searchParams: { hero?: string };
}) {
  const [heroes, items, arcana, enchantments] = await Promise.all([
    getHeroes(),
    getItems(),
    getArcana(),
    getEnchantments(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Bộ Tính Chỉ Số & Lên Đồ</h1>
        <p className="mt-1 text-sm text-slate-400">
          Chọn tướng, cấp độ, 6 món trang bị và bảng ngọc để xem tổng chỉ số thực tế theo thời gian thực.
        </p>
      </div>

      <BuildSimulator
        heroes={heroes}
        items={items}
        arcana={arcana}
        enchantments={enchantments}
        initialHeroSlug={searchParams.hero}
      />
    </div>
  );
}
