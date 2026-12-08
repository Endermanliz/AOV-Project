import { getHeroes } from "@/lib/data";
import { HeroesBrowser } from "@/components/HeroesBrowser";

export default async function HeroesPage() {
  const heroes = await getHeroes();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Danh sách Tướng Liên Quân</h1>
        <p className="mt-1 text-sm text-slate-400">
          Tra cứu thông số cơ bản, bộ kỹ năng và lịch sử tăng/giảm sức mạnh qua từng bản cập nhật.
        </p>
      </div>
      <HeroesBrowser heroes={heroes} />
    </div>
  );
}
