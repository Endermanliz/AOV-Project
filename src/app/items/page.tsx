import { getItems } from "@/lib/data";
import { ItemsBrowser } from "@/components/ItemsBrowser";

export default async function ItemsPage() {
  const items = await getItems();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Kho Trang Bị</h1>
        <p className="mt-1 text-sm text-slate-400">
          Toàn bộ chỉ số cộng thêm, giá vàng và nội tại duy nhất của trang bị trong Liên Quân Mobile.
        </p>
      </div>
      <ItemsBrowser items={items} />
    </div>
  );
}
