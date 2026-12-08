import type { SpellData } from "@/types/aov";

/**
 * Canonical 11 Summoner Spells in the current Arena of Valor / Liên Quân Mobile patch.
 * Cấm Trụ has been removed; Dịch Chuyển and Ma Chủng Hắc Ám are included.
 */
export const DEFAULT_SPELLS: SpellData[] = [
  {
    slug: "toc-bien",
    name: "Tốc Biến",
    cooldown: "120s",
    unlockLevel: 19,
    description:
      "Dịch chuyển tức thời một khoảng ngắn theo hướng chỉ định, có thể vượt qua tường mỏng.",
    tip: "Phép bổ trợ quốc dân cho Xạ thủ, Pháp sư, Đấu sĩ để tạo đột biến combo hoặc thoát thân.",
    imageUrl: "/images/spells/toc-bien.svg",
  },
  {
    slug: "trung-tri",
    name: "Trừng Trị",
    cooldown: "30s",
    unlockLevel: 1,
    description:
      "Gây sát thương chuẩn lên quái rừng/lính lân cận và làm choáng chúng; sau khi nâng cấp đồ đi rừng cấp 2–3 có thể dùng lên tướng địch để gây sát thương chuẩn và làm chậm.",
    tip: "Bắt buộc cho vị trí Đi Rừng để kiểm soát Tà Thần, Rồng và bùa lợi.",
    imageUrl: "/images/spells/trung-tri.svg",
  },
  {
    slug: "boc-pha",
    name: "Bộc Phá",
    cooldown: "90s",
    unlockLevel: 3,
    description:
      "Gây sát thương chuẩn lên các tướng địch xung quanh dựa trên phần trăm lượng máu đã mất của mục tiêu.",
    tip: "Cực mạnh trong các kèo solo đường Tà Thần hoặc Đấu sĩ kết liễu mục tiêu thấp máu.",
    imageUrl: "/images/spells/boc-pha.svg",
  },
  {
    slug: "toc-hanh",
    name: "Tốc Hành",
    cooldown: "75s",
    unlockLevel: 1,
    description:
      "Tăng mạnh tốc độ di chuyển và giúp bản thân kháng/miễn hiệu ứng làm chậm trong thời gian ngắn.",
    tip: "Rất hợp với các tướng cần thả diều hoặc áp sát liên tục như Lauriel, Allain, Richter.",
    imageUrl: "/images/spells/toc-hanh.svg",
  },
  {
    slug: "thanh-tay",
    name: "Thanh Tẩy",
    cooldown: "90s",
    unlockLevel: 15,
    description:
      "Xóa bỏ toàn bộ hiệu ứng khống chế đang chịu (trừ áp chế đặc biệt) và nhận miễn khống chế trong thoáng chốc.",
    tip: "Khắc chế cứng đội hình nhiều khống chế (Aleister, Veera, Gildur, Mina...).",
    imageUrl: "/images/spells/thanh-tay.svg",
  },
  {
    slug: "suy-nhuoc",
    name: "Suy Nhược",
    cooldown: "90s",
    unlockLevel: 11,
    description:
      "Giảm sát thương gây ra của kẻ địch trong phạm vi xung quanh và tăng tỷ lệ miễn thương cho bản thân.",
    tip: "Khắc chế cực tốt các sát thủ/pháp sư sốc sát thương mạnh khi lao vào tuyến sau.",
    imageUrl: "/images/spells/suy-nhuoc.svg",
  },
  {
    slug: "ngat-ngu",
    name: "Ngất Ngư",
    cooldown: "90s",
    unlockLevel: 7,
    description:
      "Làm choáng các kẻ địch lân cận, giảm tốc chạy và giảm song giáp của chúng trong thời gian ngắn.",
    tip: "Thích hợp cho Trợ thủ mở giao tranh bất ngờ hoặc nối chuỗi khống chế.",
    imageUrl: "/images/spells/ngat-ngu.svg",
  },
  {
    slug: "hoi-mau",
    name: "Cấp Cứu",
    cooldown: "120s",
    unlockLevel: 1,
    description:
      "Hồi phục lượng máu cho bản thân và đồng minh lân cận, đồng thời tăng tốc chạy trong thời gian ngắn.",
    tip: "Phù hợp cho Trợ thủ bảo kê hoặc Xạ thủ đi đường Rồng cần hồi phục trao đổi chiêu.",
    imageUrl: "/images/spells/hoi-mau.svg",
  },
  {
    slug: "gam-thet",
    name: "Gầm Thét",
    cooldown: "60s",
    unlockLevel: 9,
    description:
      "Tăng kháng hiệu ứng, sát thương gây ra, hút máu và tốc đánh cho bản thân trong thời gian ngắn.",
    tip: "Phù hợp với Xạ thủ/Đấu sĩ đánh tay như Valhein, Hayate, Omen để lật kèo giao tranh.",
    imageUrl: "/images/spells/gam-thet.svg",
  },
  {
    slug: "dich-chuyen",
    name: "Dịch Chuyển",
    cooldown: "90s",
    description:
      "Nhấn giữ bản đồ nhỏ để chọn chính xác vị trí và dịch chuyển tới điểm đến; trong quá trình niệm được miễn nhiễm sát thương.",
    tip: "Tạo áp lực đẩy lẻ toàn bản đồ và hỗ trợ giao tranh tổng tức thì.",
    imageUrl: "/images/spells/dich-chuyen.png",
  },
  {
    slug: "ma-chung-hac-am",
    name: "Ma Chủng Hắc Ám",
    cooldown: "100s",
    description:
      "Giảm 50% thời gian hồi chiêu còn lại của toàn bộ chiêu hiện tại, nhận lá chắn 280 (+20/cấp tướng) sát thương, đồng thời triệu hồi Ma vật hỗn mang gây 280 (+20/cấp tướng) sát thương phép và làm chậm 30% trong 1 giây.",
    tip: "Cực mạnh cho pháp sư/đấu sĩ dồn sát thương chuỗi chiêu liên hoàn và lật kèo giao tranh.",
    imageUrl: "/images/spells/ma-chung-hac-am.png",
  },
];
