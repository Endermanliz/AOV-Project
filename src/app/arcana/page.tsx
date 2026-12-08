import { getArcana } from "@/lib/data";
import { ArcanaBrowser } from "@/components/ArcanaBrowser";

export default async function ArcanaPage() {
  const arcanaList = await getArcana();
  const tier3List = arcanaList.filter((a) => a.tier === 3);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Bảng Ngọc Cấp III</h1>
        <p className="mt-1 text-sm text-slate-400">
          Chỉ hiển thị Ngọc Cấp III phân loại theo 3 màu Đỏ, Tím, Xanh / Lục (mỗi bảng ngọc chuẩn gồm 10 viên mỗi màu).
        </p>
      </div>

      <ArcanaBrowser arcanaList={tier3List} />
    </div>
  );
}
