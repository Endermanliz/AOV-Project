import fs from "node:fs";
import path from "node:path";

const attackItemUpdates = {
  "item-thuong-xuyen-pha": {
    stats: { ad: 100, cooldownReductionPct: 10 },
    passives: [
      "Nghiền nát: Tăng xuyên giáp theo cấp.",
      "Khinh công: Tăng tốc chạy sau khi gây sát thương hoặc rời giao tranh."
    ]
  },
  "item-phuc-hop-kiem": {
    stats: { ad: 70, attackSpeedPct: 20, cooldownReductionPct: 10, hp: 400, lifeStealPct: 8 },
    passives: [
      "Sức mạnh nguyên tố: Sau khi tung chiêu, đòn đánh thường kế tiếp gây thêm sát thương vật lý và tăng tốc chạy."
    ]
  },
  "item-thanh-kiem": {
    stats: { ad: 90, critChancePct: 25 },
    passives: ["Bạo kích: +40% sát thương chí mạng."]
  },
  "item-nanh-fenrir": {
    stats: { ad: 200 },
    passives: ["Chinh phạt: Gây thêm 30% sát thương lên mục tiêu dưới 50% máu."]
  },
  "item-kiem-muramasa": {
    stats: { ad: 75, cooldownReductionPct: 10, armorPiercePct: 40 },
    passives: ["Xuyên giáp: +40% Xuyên giáp."]
  },
  "item-kiem-fafnir": {
    stats: { ad: 60, attackSpeedPct: 30, lifeStealPct: 10 },
    passives: ["Hơi thở rồng: Đòn đánh thường gây thêm sát thương bằng 8% máu hiện tại của mục tiêu."]
  },
  "item-thuong-longinus": {
    stats: { ad: 80, armor: 150, cooldownReductionPct: 15 },
    passives: ["Sắt cày: Đòn đánh thường giảm giáp mục tiêu, cộng dồn tối đa 4 lần."]
  },
  "item-quat-ta-ma": {
    stats: { ad: 100, lifeStealPct: 25 },
    passives: ["Ma thuật: Kích hoạt giúp tăng tốc đánh và hút máu vật lý cực mạnh."]
  },
  "item-song-dao-bao-tap": {
    stats: { attackSpeedPct: 35, critChancePct: 20, moveSpeedPct: 5 },
    passives: ["Cuồng phong: Tăng tốc chạy và tốc đánh khi đánh trúng địch."]
  },
  "item-diet-than-cung": {
    stats: { ad: 60, attackSpeedPct: 25, critChancePct: 25 },
    passives: ["Bắn xuyên: Đòn đánh thường tăng tầm đánh và xuyên giáp."]
  },
  "item-cung-ta-ma": {
    stats: { ad: 100, lifeStealPct: 25, critChancePct: 15 },
    passives: ["Hút máu hỗn mang: Kích hoạt nhận lượng lớn hút máu và tốc đánh."]
  },
  "item-quy-kiem": {
    stats: { ad: 100, lifeStealPct: 25 },
    passives: ["Hút máu: +25% hút máu vật lý."]
  },
  "item-huyet-anh-dao": {
    stats: { lifeStealPct: 30 },
    passives: ["Huyết yến: Khi máu thấp nhận hồi máu tích lũy."]
  },
  "item-thuong-khung-kiem": {
    stats: { ad: 80, attackSpeedPct: 20, cooldownReductionPct: 10 },
    passives: ["Bất tử tạm thời khi kích hoạt."]
  },
  "item-vuot-hung-tan": {
    stats: { attackSpeedPct: 30, critChancePct: 20 },
    passives: ["Chí mạng."]
  }
};

const importedPath = path.resolve(process.cwd(), "src/data/imported-data.json");
if (fs.existsSync(importedPath)) {
  const raw = fs.readFileSync(importedPath, "utf8");
  const data = JSON.parse(raw);

  if (data.items && Array.isArray(data.items)) {
    data.items = data.items.map((item) => {
      if (attackItemUpdates[item.id] || item.category === "Công") {
        const update = attackItemUpdates[item.id];
        if (update) {
          item.stats = update.stats;
          if (update.passives) item.passives = update.passives;
        }
        item.category = "Công";
      }
      return item;
    });

    fs.writeFileSync(importedPath, JSON.stringify(data, null, 2), "utf8");
    console.log("Successfully updated attack items in imported-data.json!");
  }
}
