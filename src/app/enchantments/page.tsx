import { getEnchantments } from "@/lib/data";
import { EnchantmentsBoard } from "@/components/EnchantmentsBoard";

export default async function EnchantmentsPage() {
  const enchantments = await getEnchantments();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Hệ thống Phù Hiệu</h1>
        <p className="mt-1 text-sm text-slate-400">
          Bấm chọn từng phù hiệu trong 4 nhánh thế lực để xem chi tiết hiệu ứng và phối nhanh bộ 3 tầng.
        </p>
      </div>

      <EnchantmentsBoard enchantments={enchantments} />
    </div>
  );
}
