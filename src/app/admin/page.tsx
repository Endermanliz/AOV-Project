import { getDataSourceMode, getPatchDrafts } from "@/lib/data";
import { AdminDraftsPanel } from "@/components/AdminDraftsPanel";

export default async function AdminPage() {
  const [mode, drafts] = await Promise.all([
    getDataSourceMode(),
    getPatchDrafts(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">
          Quản trị Patch Note & Tự động hóa
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Nơi nhận bản nháp thay đổi cân bằng do GitHub Actions + AI bóc tách từ trang chủ Garena, chờ duyệt 1-click để ghi vào lịch sử cân bằng.
        </p>
      </div>

      <AdminDraftsPanel initialDrafts={drafts} mode={mode} />
    </div>
  );
}
