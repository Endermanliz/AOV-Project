import { SEED_SPELLS } from "@/data/seed-data";
import { SpellsBoard } from "@/components/SpellsBoard";

export default function SpellsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">
          Phép Bổ Trợ <span className="text-[#eab308]">(Phụ Trợ)</span>
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Danh sách đầy đủ phép bổ trợ trong Liên Quân Mobile kèm thời gian hồi chiêu, cấp độ mở khóa và mẹo sử dụng.
        </p>
      </div>

      <SpellsBoard initialSpells={SEED_SPELLS} />
    </div>
  );
}
