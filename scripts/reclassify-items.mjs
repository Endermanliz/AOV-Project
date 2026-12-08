import fs from "node:fs";
import path from "node:path";

const importedPath = path.resolve(process.cwd(), "src/data/imported-data.json");
if (fs.existsSync(importedPath)) {
  const raw = fs.readFileSync(importedPath, "utf8");
  const data = JSON.parse(raw);

  if (data.items && Array.isArray(data.items)) {
    data.items = data.items.map((item) => {
      const id = item.id.toLowerCase();
      const name = item.name.toLowerCase();

      // 1. Tốc chạy (Giày)
      if (id.includes("giay") || name.startsWith("giày")) {
        item.category = "Tốc chạy";
      }
      // 2. Phụ trợ (Trợ thủ, Bảo thạch, Đại địa, Liệt hoả)
      else if (
        id.includes("liet-hoa") ||
        id.includes("dai-dia") ||
        id.includes("bao-thach") ||
        id.includes("phu-trợ") ||
        id.includes("phu-thuy-hoa-giai") ||
        name.includes("liệt hoả") ||
        name.includes("đại địa") ||
        name.includes("bảo thạch") ||
        name.includes("phụ trợ")
      ) {
        item.category = "Phụ trợ";
      }
      // 3. Đi rừng
      else if (
        id.includes("truy-hon") ||
        id.includes("leviathan") ||
        id.includes("loki") ||
        id.includes("gio-loc") ||
        id.includes("truy-kich") ||
        id.includes("gnoll") ||
        id.includes("hien-te") ||
        id.includes("rua-tho-san") ||
        id.includes("riu-") ||
        name.includes("rìu") ||
        name.includes("gươm loka") ||
        name.includes("đao truy kích")
      ) {
        // Check if it's jungle
        if (
          ["item-kiem-truy-hon", "item-riu-leviathan", "item-guom-loki", "item-cung-gio-loc", "item-dao-truy-kich", "item-riu-gnoll", "item-guom-hien-te", "item-rua-tho-san"].some(j => id.includes(j.replace("item-", ""))) ||
          item.category === "Đi rừng"
        ) {
          item.category = "Đi rừng";
        }
      }

      // If category is still "Công" or "Thủ" or "Phép", verify based on name/stats
      if (
        name.includes("sách") ||
        name.includes("trượng") ||
        name.includes("mặt nạ berith") ||
        name.includes("vòng") ||
        name.includes("phượng hoàng") ||
        name.includes("huyết trượng") ||
        name.includes("quả cầu băng sương") ||
        name.includes("ma pháp") ||
        name.includes("nhẫn ma pháp")
      ) {
        if (item.category !== "Tốc chạy" && item.category !== "Phụ trợ" && item.category !== "Đi rừng") {
          item.category = "Phép";
        }
      } else if (
        name.includes("giáp") ||
        name.includes("khiên") ||
        name.includes("huân chương") ||
        name.includes("áo choàng") ||
        name.includes("găng bạch kim")
      ) {
        if (item.category !== "Tốc chạy" && item.category !== "Phụ trợ" && item.category !== "Đi rừng") {
          item.category = "Thủ";
        }
      }

      return item;
    });

    fs.writeFileSync(importedPath, JSON.stringify(data, null, 2), "utf8");
    console.log("Successfully reclassified imported items!");
  }
}
