import fs from "node:fs";
import path from "node:path";
import { DEFAULT_SPELLS } from "@/lib/spells-catalog";
import type {
  ArcanaData,
  EnchantmentData,
  HeroData,
  ItemData,
  PatchData,
  PatchDraftData,
  SpellData,
} from "@/types/aov";

interface ImportedBundle {
  heroes?: HeroData[];
  items?: ItemData[];
  arcana?: ArcanaData[];
  enchantments?: EnchantmentData[];
  spells?: SpellData[];
}

function loadImportedBundle(): ImportedBundle | null {
  try {
    const filePath = path.resolve(process.cwd(), "src/data/imported-data.json");
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, "utf8");
    return JSON.parse(raw) as ImportedBundle;
  } catch {
    return null;
  }
}

const IMPORTED = loadImportedBundle();

export const SEED_PATCHES: PatchData[] = [
  {
    id: "patch-s4-2026",
    version: "S4 2026",
    title: "Lễ Hội Mùa Đông & Cân Bằng Chiến Trường",
    releasedAt: "2026-11-20T00:00:00.000Z",
    notesUrl: "https://lienquan.garena.vn/tin-tuc/",
  },
];

const STARTER_HEROES: HeroData[] = [
  {
    id: "hero-nakroth",
    slug: "nakroth",
    name: "Nakroth",
    title: "Lưỡi Đao Phán Xét",
    roles: ["Assassin"],
    lanes: ["Jungle"],
    difficulty: 9,
    winRatePct: 51.4,
    pickRatePct: 14.8,
    banRatePct: 6.2,
    tier: "S",
    baseStats: {
      hp: 3180,
      hpPerLevel: 215,
      mana: 450,
      manaPerLevel: 28,
      ad: 174,
      adPerLevel: 12,
      armor: 128,
      armorPerLevel: 16,
      magicDef: 80,
      magicDefPerLevel: 10,
      attackSpeedPct: 0,
      attackSpeedPerLevelPct: 3,
      moveSpeed: 380,
    },
    skills: [
      {
        slot: "passive",
        name: "Thẩm Phán Oai Nghiêm",
        cooldown: "0s",
        manaCost: "0",
        description:
          "Đòn đánh thường thứ 4 hất tung mục tiêu và tăng tốc đánh cho Nakroth sau khi tung chiêu trúng đích.",
        tags: ["Khống chế", "Tốc đánh"],
      },
      {
        slot: "skill_1",
        name: "Bồi Thẩm Đoàn",
        cooldown: "9.5s / 9s / 8.5s / 8s / 7.5s / 7s",
        manaCost: "50",
        description:
          "Lướt tới hất tung kẻ địch trong phạm vi, có thể tái kích hoạt lướt thêm một lần nữa trong 5 giây.",
        tags: ["Cơ động", "Hất tung"],
      },
      {
        slot: "skill_2",
        name: "Nguồn Cơn Rắc Rối",
        cooldown: "5s",
        manaCost: "55",
        description:
          "Lướt ngược về phía sau và cường hóa đòn đánh thường kế tiếp thành chém quét tầm rộng.",
        tags: ["Cơ động", "Sát thương"],
      },
      {
        slot: "ultimate",
        name: "Gươm Hành Quyết",
        cooldown: "32s / 28s / 24s",
        manaCost: "100",
        description:
          "Chém liên hoàn phía trước gây sát thương vật lý, nhận miễn khống chế trong thời gian tung chiêu và hất tung ở nhát cuối.",
        tags: ["Miễn khống", "Dồn sát thương"],
      },
    ],
    balanceLogs: [
      {
        id: "bal-nak-1",
        patchVersion: "S4 2026",
        changeType: "adjust",
        target: "Chiêu 1 - Bồi Thẩm Đoàn",
        summary: "Điều chỉnh hồi chiêu ở các cấp đầu để cân bằng nhịp cướp rừng.",
        oldValue: "9s ở mọi cấp",
        newValue: "9.5s -> 7s theo cấp chiêu",
        createdAt: "2026-11-20T00:00:00.000Z",
      },
    ],
  },
  {
    id: "hero-florentino",
    slug: "florentino",
    name: "Florentino",
    title: "Kiếm Sĩ Bất Bại",
    roles: ["Warrior"],
    lanes: ["Dark Slayer"],
    difficulty: 10,
    winRatePct: 50.9,
    pickRatePct: 12.1,
    banRatePct: 24.5,
    tier: "S+",
    baseStats: {
      hp: 3420,
      hpPerLevel: 260,
      mana: 0,
      manaPerLevel: 0,
      ad: 168,
      adPerLevel: 11,
      armor: 142,
      armorPerLevel: 18,
      magicDef: 80,
      magicDefPerLevel: 11,
      attackSpeedPct: 0,
      attackSpeedPerLevelPct: 2.5,
      moveSpeed: 380,
    },
    skills: [
      {
        slot: "passive",
        name: "Xuất Chúng",
        cooldown: "0s",
        manaCost: "0",
        description:
          "Sau khi rời giao tranh, đòn đánh thường kế tiếp thành Đột kích gây sát thương cộng thêm, làm chậm và hồi máu.",
        tags: ["Đột kích", "Hồi phục"],
      },
      {
        slot: "skill_1",
        name: "Hào Hoa",
        cooldown: "8s -> 6s",
        manaCost: "40 Nội năng",
        description:
          "Ném hoa gây sát thương, làm choáng mục tiêu đầu tiên và tạo 3 đóa hoa xung quanh để nhặt hồi nội năng.",
        tags: ["Choáng", "Tạo hoa"],
      },
      {
        slot: "skill_2",
        name: "Thưởng Hoa",
        cooldown: "4s",
        manaCost: "40 Nội năng",
        description:
          "Tung 3 nhát kiếm liên tiếp gây sát thương chuẩn theo phần trăm máu tối đa của mục tiêu.",
        tags: ["Sát thương chuẩn"],
      },
      {
        slot: "ultimate",
        name: "Tài Hoa",
        cooldown: "36s / 32s / 28s",
        manaCost: "0",
        description:
          "Lướt tới chỉ định mục tiêu quyết đấu, miễn khống chế với các kẻ địch khác và nhận giảm sát thương.",
        tags: ["Miễn khống", "Quyết đấu"],
      },
    ],
    balanceLogs: [
      {
        id: "bal-flo-1",
        patchVersion: "S4 2026",
        changeType: "nerf",
        target: "Chiêu 2 - Thưởng Hoa",
        summary: "Giảm nhẹ sát thương chuẩn theo % máu ở giai đoạn đầu trận.",
        oldValue: "4% (+1% mỗi 100 công vật lý cộng thêm)",
        newValue: "3.5% (+1% mỗi 100 công vật lý cộng thêm)",
        createdAt: "2026-11-20T00:00:00.000Z",
      },
    ],
  },
  {
    id: "hero-tulen",
    slug: "tulen",
    name: "Tulen",
    title: "Hoàng Tử Lôi Quang",
    roles: ["Mage"],
    lanes: ["Mid", "Jungle"],
    difficulty: 7,
    winRatePct: 52.1,
    pickRatePct: 11.4,
    banRatePct: 4.8,
    tier: "S",
    baseStats: {
      hp: 3150,
      hpPerLevel: 210,
      mana: 490,
      manaPerLevel: 35,
      ad: 160,
      adPerLevel: 8,
      armor: 112,
      armorPerLevel: 14,
      magicDef: 80,
      magicDefPerLevel: 10,
      attackSpeedPct: 0,
      attackSpeedPerLevelPct: 1.5,
      moveSpeed: 370,
    },
    skills: [
      {
        slot: "passive",
        name: "Lôi Điện",
        cooldown: "0s",
        manaCost: "0",
        description:
          "Tích đủ 5 dấu ấn Lôi Điện sẽ triệu hồi 5 tia sét xoay quanh tự động bắn vào kẻ địch lân cận.",
        tags: ["Dồn sát thương", "Nội tại"],
      },
      {
        slot: "skill_1",
        name: "Lôi Quang",
        cooldown: "6s -> 4.5s",
        manaCost: "60",
        description:
          "Bắn ra 3 tia sét theo hình quạt, mỗi tia trúng đích cộng 1 dấu ấn Lôi Điện.",
        tags: ["Cấu rỉa", "Tích dấu ấn"],
      },
      {
        slot: "skill_2",
        name: "Lôi Động",
        cooldown: "2s (tích tối đa 3 lần)",
        manaCost: "40",
        description:
          "Biến tới vị trí chỉ định gây sát thương phép tại điểm đi và điểm đến, làm chậm kẻ địch.",
        tags: ["Cơ động", "Làm chậm"],
      },
      {
        slot: "ultimate",
        name: "Lôi Điểu",
        cooldown: "35s / 30s / 25s",
        manaCost: "100",
        description:
          "Bắn Lôi Điểu khóa mục tiêu gây sát thương theo máu đã mất; nếu hạ gục trực tiếp sẽ giảm mạnh hồi chiêu.",
        tags: ["Kết liễu", "Reset hồi chiêu"],
      },
    ],
    balanceLogs: [],
  },
  {
    id: "hero-violet",
    slug: "violet",
    name: "Violet",
    title: "Tay Súng Quả Cảm",
    roles: ["Marksman"],
    lanes: ["Abyssal Dragon"],
    difficulty: 5,
    winRatePct: 51.8,
    pickRatePct: 16.5,
    banRatePct: 3.1,
    tier: "S",
    baseStats: {
      hp: 3020,
      hpPerLevel: 195,
      mana: 440,
      manaPerLevel: 26,
      ad: 172,
      adPerLevel: 13,
      armor: 110,
      armorPerLevel: 13,
      magicDef: 80,
      magicDefPerLevel: 9,
      attackSpeedPct: 0,
      attackSpeedPerLevelPct: 3.5,
      moveSpeed: 350,
    },
    skills: [
      {
        slot: "passive",
        name: "Nạp Đạn",
        cooldown: "0s",
        manaCost: "0",
        description:
          "Mỗi đòn đánh thường trúng đích giảm 0.5 giây hồi chiêu Đạn Xuyên Thấu.",
        tags: ["Giảm hồi chiêu"],
      },
      {
        slot: "skill_1",
        name: "Đạn Xuyên Thấu",
        cooldown: "5s",
        manaCost: "45",
        description:
          "Nhào lộn theo hướng chỉ định và cường hóa đòn đánh tiếp theo tầm xa xuyên thẳng hàng.",
        tags: ["Cơ động", "Tầm xa"],
      },
      {
        slot: "skill_2",
        name: "Khai Hỏa",
        cooldown: "8s -> 6s",
        manaCost: "50",
        description:
          "Ném lựu đạn gây sát thương vật lý và làm chậm kẻ địch trong vùng nổ.",
        tags: ["Làm chậm", "Diện rộng"],
      },
      {
        slot: "ultimate",
        name: "Pháo Đại",
        cooldown: "30s / 25s / 20s",
        manaCost: "100",
        description:
          "Bắn đại bác tầm xa gây sát thương diện rộng kèm thêm sát thương theo máu đã mất của mục tiêu.",
        tags: ["Cấu rỉa", "Kết liễu"],
      },
    ],
    balanceLogs: [],
  },
  {
    id: "hero-toro",
    slug: "toro",
    name: "Toro",
    title: "Ngưu Ma Vương",
    roles: ["Tank", "Support"],
    lanes: ["Support"],
    difficulty: 3,
    winRatePct: 52.6,
    pickRatePct: 7.4,
    banRatePct: 1.5,
    tier: "A",
    baseStats: {
      hp: 3820,
      hpPerLevel: 340,
      mana: 420,
      manaPerLevel: 24,
      ad: 158,
      adPerLevel: 9,
      armor: 165,
      armorPerLevel: 22,
      magicDef: 90,
      magicDefPerLevel: 12,
      attackSpeedPct: 0,
      attackSpeedPerLevelPct: 1.5,
      moveSpeed: 380,
    },
    skills: [
      {
        slot: "passive",
        name: "Mình Đồng Da Sắt",
        cooldown: "0s",
        manaCost: "0",
        description:
          "Khi tung chiêu thức được miễn khống chế và giảm sát thương nhận vào.",
        tags: ["Miễn khống", "Giảm sát thương"],
      },
      {
        slot: "skill_1",
        name: "Sừng Húc",
        cooldown: "9s -> 7s",
        manaCost: "60",
        description: "Lao tới húc tung kẻ địch trên đường đi và gây sát thương vật lý.",
        tags: ["Hất tung", "Mở giao tranh"],
      },
      {
        slot: "skill_2",
        name: "Dư Chấn",
        cooldown: "8s",
        manaCost: "50",
        description:
          "Tụ lực rồi giậm mạnh xuống đất gây sát thương theo phần trăm máu tối đa và làm chậm.",
        tags: ["Làm chậm", "Chống chịu"],
      },
      {
        slot: "ultimate",
        name: "Đại Địa Chấn",
        cooldown: "40s / 35s / 30s",
        manaCost: "100",
        description:
          "Nhảy tới vùng chỉ định nện xuống đất 3 nhịp, nhịp cuối hất tung toàn bộ kẻ địch trong vùng.",
        tags: ["Hất tung diện rộng"],
      },
    ],
    balanceLogs: [],
  },
  {
    id: "hero-helen",
    slug: "helen",
    name: "Helen",
    title: "Thần Sứ Rừng Xanh",
    roles: ["Support"],
    lanes: ["Support"],
    difficulty: 2,
    winRatePct: 53.2,
    pickRatePct: 8.9,
    banRatePct: 11.4,
    tier: "S",
    baseStats: {
      hp: 3250,
      hpPerLevel: 225,
      mana: 470,
      manaPerLevel: 32,
      ad: 152,
      adPerLevel: 8,
      armor: 132,
      armorPerLevel: 16,
      magicDef: 85,
      magicDefPerLevel: 11,
      attackSpeedPct: 0,
      attackSpeedPerLevelPct: 1.5,
      moveSpeed: 360,
    },
    skills: [
      {
        slot: "passive",
        name: "Thánh Linh Bảo Hộ",
        cooldown: "10s",
        manaCost: "0",
        description:
          "Khi chịu sát thương sẽ tăng tốc chạy và hồi phục máu cho bản thân cùng đồng minh thấp máu gần nhất.",
        tags: ["Hồi máu", "Tăng tốc"],
      },
      {
        slot: "skill_1",
        name: "Khúc Nhạc Rừng Sâu",
        cooldown: "11s -> 8.5s",
        manaCost: "70",
        description:
          "Tạo vòng hào quang hồi máu liên tục và tăng tốc chạy cho bản thân cùng đồng minh xung quanh.",
        tags: ["Hồi máu diện rộng"],
      },
      {
        slot: "skill_2",
        name: "Ánh Sáng Tinh Linh",
        cooldown: "10s -> 7.5s",
        manaCost: "60",
        description: "Bắn tinh linh nảy qua tối đa 6 mục tiêu gây sát thương phép và làm choáng.",
        tags: ["Choáng", "Khống chế"],
      },
      {
        slot: "ultimate",
        name: "Kết Giới Sinh Mệnh",
        cooldown: "42s / 36s / 30s",
        manaCost: "120",
        description:
          "Tạo kết giới hồi máu cực mạnh và tăng song giáp cho đồng minh bên trong phạm vi.",
        tags: ["Hồi máu", "Tăng giáp"],
      },
    ],
    balanceLogs: [],
  },
];

const STARTER_ITEMS: ItemData[] = [
  {
    id: "item-giay-thuong",
    slug: "giay-thu",
    name: "Giày Thường",
    category: "Tốc chạy",
    tier: 1,
    price: 300,
    stats: { moveSpeed: 30 },
    passives: [],
    buildsFrom: [],
  },
  {
    id: "item-kiem-dai",
    slug: "kiem-dai",
    name: "Kiếm Dài",
    category: "Công",
    tier: 1,
    price: 200,
    stats: { ad: 20 },
    passives: [],
    buildsFrom: [],
  },
  {
    id: "item-sach-phep",
    slug: "sach-phep",
    name: "Sách Phép",
    category: "Phép",
    tier: 1,
    price: 200,
    stats: { ap: 20 },
    passives: [],
    buildsFrom: [],
  },
  {
    id: "item-giap-sat",
    slug: "giap-sat",
    name: "Giáp Sắt",
    category: "Thủ",
    tier: 1,
    price: 220,
    stats: { armor: 90 },
    passives: [],
    buildsFrom: [],
  },
  {
    id: "item-giay-kien-cuong",
    slug: "giay-kien-cuong",
    name: "Giày Kiên Cường",
    category: "Tốc chạy",
    tier: 2,
    price: 710,
    stats: { moveSpeed: 60, magicDef: 110 },
    passives: ["Kháng hiệu ứng: +35% kháng hiệu ứng khống chế."],
    buildsFrom: ["Giày Thường"],
  },
  {
    id: "item-giay-du-muc",
    slug: "giay-du-muc",
    name: "Giày Du Mục",
    category: "Tốc chạy",
    tier: 2,
    price: 710,
    stats: { moveSpeed: 60, attackSpeedPct: 25 },
    passives: ["Gia tốc di chuyển cơ bản."],
    buildsFrom: ["Giày Thường"],
  },
  {
    id: "item-thuong-xuyen-pha",
    slug: "thuong-xuyen-pha",
    name: "Thương Xuyên Phá",
    category: "Công",
    tier: 3,
    price: 2020,
    stats: { ad: 100, cooldownReductionPct: 10 },
    passives: [
      "Nghiền nát: Tăng xuyên giáp theo cấp (tối đa 100 + 8 * cấp).",
      "Khinh công: Tăng tốc chạy sau khi gây sát thương hoặc rời giao tranh.",
    ],
    buildsFrom: ["Kiếm Dài", "Thương Khung Long"],
  },
  {
    id: "item-phuc-hop-kiem",
    slug: "phuc-hop-kiem",
    name: "Phức Hợp Kiếm",
    category: "Công",
    tier: 3,
    price: 2270,
    stats: {
      ad: 70,
      attackSpeedPct: 20,
      cooldownReductionPct: 10,
      hp: 400,
      lifeStealPct: 8,
    },
    passives: [
      "Sức mạnh nguyên tố: Sau khi tung chiêu, đòn đánh thường kế tiếp gây thêm sát thương vật lý và tăng tốc chạy.",
    ],
    buildsFrom: ["Kiếm B.F", "Rìu Hyoga"],
  },
  {
    id: "item-thanh-kiem",
    slug: "thanh-kiem",
    name: "Thánh Kiếm",
    category: "Công",
    tier: 3,
    price: 2150,
    stats: { ad: 90, critChancePct: 25 },
    passives: ["Bạo kích: +40% sát thương chí mạng."],
    buildsFrom: ["Kiếm B.F", "Găng Tay"],
  },
  {
    id: "item-nanh-fenrir",
    slug: "nanh-fenrir",
    name: "Nanh Fenrir",
    category: "Công",
    tier: 3,
    price: 2950,
    stats: { ad: 200 },
    passives: ["Chinh phạt: Gây thêm 30% sát thương lên mục tiêu dưới 50% máu."],
    buildsFrom: ["Kiếm B.F", "Kiếm B.F"],
  },
  {
    id: "item-vuong-mien-hecate",
    slug: "vuong-mien-hecate",
    name: "Vương Miện Hecate",
    category: "Phép",
    tier: 3,
    price: 2300,
    stats: { ap: 240 },
    passives: ["Duy nhất: Tăng 35% công phép tổng."],
    buildsFrom: ["Sách Phép", "Sách Phép"],
  },
  {
    id: "item-mat-na-berith",
    slug: "mat-na-berith",
    name: "Mặt Nạ Berith",
    category: "Phép",
    tier: 3,
    price: 2040,
    stats: { ap: 140, armor: 225, cooldownReductionPct: 10 },
    passives: [
      "Thống khổ: Chiêu thức trúng đích đốt máu mục tiêu theo % máu hiện tại trong 3 giây.",
    ],
    buildsFrom: ["Nhẫn Ma Pháp", "Giáp Sắt"],
  },
  {
    id: "item-khien-huyen-thoai",
    slug: "khien-huyen-thoai",
    name: "Khiên Huyền Thoại",
    category: "Thủ",
    tier: 3,
    price: 2050,
    stats: { armor: 360, mana: 400, cooldownReductionPct: 20 },
    passives: [
      "Khiên Lạnh: Giảm 30% tốc đánh và 15% tốc chạy của kẻ địch đánh thường vào bản thân.",
    ],
    buildsFrom: ["Giáp Sắt", "Nhẫn Cổ"],
  },
  {
    id: "item-huan-chuong-troy",
    slug: "huan-chuong-troy",
    name: "Huân Chương Troy",
    category: "Thủ",
    tier: 3,
    price: 2220,
    stats: { hp: 1000, magicDef: 300, cooldownReductionPct: 10 },
    passives: ["Hộ mệnh: Tạo lớp lá chắn hấp thụ sát thương phép định kỳ."],
    buildsFrom: ["Áo Choàng Thần Ra", "Ngọc Đại Pháp Sư"],
  },
  {
    id: "item-kiem-truy-hon",
    slug: "kiem-truy-hon",
    name: "Kiếm Truy Hồn",
    category: "Đi rừng",
    tier: 3,
    price: 1850,
    stats: { ad: 80, cooldownReductionPct: 15 },
    passives: [
      "Săn bắt: Tích lũy tối đa 30 điểm cộng dồn công vật lý khi hạ quái rừng hoặc tướng.",
    ],
    buildsFrom: ["Dao Găm"],
  },
  {
    id: "item-phu-thuy-hoa-giai",
    slug: "phu-thuy-hoa-giai",
    name: "Phụ Trợ Hóa Giải (Liệt Hỏa / Thổ Hệ)",
    category: "Phụ trợ",
    tier: 3,
    price: 1900,
    stats: { hp: 800, moveSpeedPct: 5, cooldownReductionPct: 10 },
    passives: [
      "Kích hoạt - Hóa giải: Xóa toàn bộ hiệu ứng khống chế cho đồng minh xung quanh và tạo lá chắn nhẹ.",
    ],
    buildsFrom: ["Đá Nguyên Thủy"],
  },
];

const STARTER_ARCANA: ArcanaData[] = [
  {
    id: "arcana-cong-vat-ly-xuyen-giap",
    slug: "do-cong-vat-ly-xuyen-giap",
    name: "Đỏ III: Công vật lý / Xuyên giáp",
    color: "Đỏ",
    tier: 3,
    stats: { ad: 2.0, armorPierce: 3.6 },
    description: "Tối ưu cho sát thủ và đấu sĩ dồn sát thương vật lý đầu trận.",
  },
  {
    id: "arcana-ty-le-chi-mang",
    slug: "do-ty-le-chi-mang",
    name: "Đỏ III: Tỷ lệ chí mạng",
    color: "Đỏ",
    tier: 3,
    stats: { critChancePct: 1.6 },
    description: "Phù hợp cho xạ thủ và sát thủ đánh tay cần chí mạng cao.",
  },
  {
    id: "arcana-toc-danh-ty-le-chi-mang",
    slug: "do-toc-danh-chi-mang",
    name: "Đỏ III: Tốc đánh / Tỷ lệ chí mạng",
    color: "Đỏ",
    tier: 3,
    stats: { attackSpeedPct: 1.6, critChancePct: 0.5 },
    description: "Cân bằng giữa tốc đánh và chí mạng cho xạ thủ tay dài.",
  },
  {
    id: "arcana-cong-phep-xuyen-giap-phep",
    slug: "do-cong-phep-xuyen-phep",
    name: "Đỏ III: Công phép / Xuyên giáp phép",
    color: "Đỏ",
    tier: 3,
    stats: { ap: 4.2, magicPierce: 2.4 },
    description: "Ngọc chuẩn cho hầu hết pháp sư đường giữa.",
  },
  {
    id: "arcana-toc-danh-toc-chay",
    slug: "tim-toc-danh-toc-chay",
    name: "Tím III: Tốc đánh / Tốc chạy",
    color: "Tím",
    tier: 3,
    stats: { attackSpeedPct: 1.0, moveSpeedPct: 1.0 },
    description: "Tăng độ cơ động và tốc đánh cho xạ thủ, đấu sĩ.",
  },
  {
    id: "arcana-cong-vat-ly-toc-chay",
    slug: "tim-cong-vat-ly-toc-chay",
    name: "Tím III: Công vật lý / Tốc chạy",
    color: "Tím",
    tier: 3,
    stats: { ad: 1.6, moveSpeedPct: 1.0 },
    description: "Tăng sát thương tay và tốc độ đảo đường cho sát thủ.",
  },
  {
    id: "arcana-hut-mau-phep",
    slug: "tim-cong-phep-hut-mau-phep",
    name: "Tím III: Công phép / Hút máu phép",
    color: "Tím",
    tier: 3,
    stats: { ap: 2.4, magicLifeStealPct: 1.0 },
    description: "Giúp pháp sư trụ đường tốt và hồi phục trong giao tranh.",
  },
  {
    id: "arcana-mau-toc-chay",
    slug: "tim-mau-hoi-mau-toc-chay",
    name: "Tím III: Máu tối đa / Tốc chạy",
    color: "Tím",
    tier: 3,
    stats: { hp: 45, moveSpeedPct: 0.4, hpRegen5s: 5.2 },
    description: "Chuẩn cho đỡ đòn và trợ thủ mở giao tranh.",
  },
  {
    id: "arcana-xanh-cong-xuyen-giap",
    slug: "xanh-cong-vat-ly-xuyen-giap",
    name: "Xanh III: Công vật lý / Xuyên giáp",
    color: "Xanh",
    tier: 3,
    stats: { ad: 0.9, armorPierce: 6.4 },
    description: "Ngọc xanh quốc dân cho mọi tướng sát thương vật lý (64 xuyên giáp).",
  },
  {
    id: "arcana-xanh-toc-danh-xuyen-phep",
    slug: "xanh-toc-danh-xuyen-phep",
    name: "Xanh III: Tốc đánh / Xuyên giáp phép",
    color: "Xanh",
    tier: 3,
    stats: { attackSpeedPct: 0.6, magicPierce: 6.4 },
    description: "Ngọc xanh chuẩn cho pháp sư cấu rỉa và dồn sát thương.",
  },
  {
    id: "arcana-xanh-giap-hoi-chieu",
    slug: "xanh-mau-giam-hoi-chieu",
    name: "Xanh III: Máu / Giảm hồi chiêu",
    color: "Xanh",
    tier: 3,
    stats: { hp: 37.5, cooldownReductionPct: 0.6 },
    description: "Phù hợp cho trợ thủ cần tung chiêu liên tục.",
  },
];

const STARTER_ENCHANTMENTS: EnchantmentData[] = [
  {
    id: "ench-tinh-linh",
    slug: "luyen-kim-tinh-linh",
    name: "Tinh Linh",
    realm: "Tháp Quang Minh",
    slotLevel: 3,
    isMain: true,
    cooldown: "0s",
    effect:
      "Đòn đánh thường cộng dồn 3 lần sẽ triệu hồi Tinh Linh hỗ trợ bắn kèm sát thương phép/vật lý.",
  },
  {
    id: "ench-than-quang",
    slug: "than-quang",
    name: "Thần Quang",
    realm: "Tháp Quang Minh",
    slotLevel: 3,
    isMain: true,
    cooldown: "15s",
    effect:
      "Chiêu thức hoặc đòn đánh tích đủ điều kiện giáng sấm sét gây sát thương phép diện hẹp.",
  },
  {
    id: "ench-tuong-phan",
    slug: "tuong-phan",
    name: "Tương Phản",
    realm: "Tháp Quang Minh",
    slotLevel: 1,
    isMain: false,
    cooldown: "0s",
    effect: "Tăng 3% sát thương gây ra nhưng phải nhận thêm 2% sát thương.",
  },
  {
    id: "ench-ma-chu",
    slug: "ma-chu",
    name: "Ma Chú",
    realm: "Vực Hỗn Mang",
    slotLevel: 3,
    isMain: true,
    cooldown: "15s",
    effect:
      "Gây sát thương bằng đòn đánh hoặc chiêu thức 3 lần lên tướng địch sẽ kích hoạt ấn nổ gây sát thương phép.",
  },
  {
    id: "ench-dau-an-ta-linh",
    slug: "dau-an-ta-linh",
    name: "Đấu Khí",
    realm: "Vực Hỗn Mang",
    slotLevel: 3,
    isMain: true,
    cooldown: "0s",
    effect:
      "Khi đánh trúng tướng địch tích tầng cộng dồn tăng sát thương và hồi máu khi đủ 10 tầng.",
  },
  {
    id: "ench-du-anh",
    slug: "du-anh",
    name: "Dư Ảnh",
    realm: "Vực Hỗn Mang",
    slotLevel: 1,
    isMain: false,
    cooldown: "4s",
    effect: "Sau khi dùng chiêu lướt hoặc vượt địa hình nhận thêm xuyên giáp / xuyên phép.",
  },
  {
    id: "ench-qua-cau-bang-suong",
    slug: "qua-cau-bang-suong",
    name: "Quả Cầu Băng Sương",
    realm: "Thành Khởi Nguyên",
    slotLevel: 1,
    isMain: false,
    cooldown: "90s",
    effect: "Nhận trang bị kích hoạt Quả Cầu Băng Sương miễn nhiễm sát thương trong 1.5s.",
  },
  {
    id: "ench-chuyen-sinh",
    slug: "chuyen-sinh",
    name: "Chuyển Sinh",
    realm: "Thành Khởi Nguyên",
    slotLevel: 3,
    isMain: true,
    cooldown: "240s",
    effect: "Hồi sinh tại tế đàn ngay lập tức sau khi bị hạ gục (tối đa số lần nhất định).",
  },
  {
    id: "ench-moc-giap",
    slug: "moc-giap",
    name: "Mộc Giáp",
    realm: "Rừng Nguyên Sinh",
    slotLevel: 3,
    isMain: true,
    cooldown: "15s",
    effect:
      "Chịu sát thương liên tiếp sẽ kích hoạt nổ sóng xung kích gây sát thương theo % máu và làm chậm.",
  },
  {
    id: "ench-duoc-thuy",
    slug: "duoc-thuy",
    name: "Du Kích / Hồi Sinh Rừng",
    realm: "Rừng Nguyên Sinh",
    slotLevel: 2,
    isMain: false,
    cooldown: "0s",
    effect: "Tăng hồi phục hoặc chống chịu khi ở gần bụi cỏ và sông.",
  },
];

export const SEED_PATCH_DRAFTS: PatchDraftData[] = [
  {
    id: "draft-sample-1",
    patchVersion: "S4 2026 - Hotfix",
    sourceTitle: "[Mẫu Demo] Chi tiết chỉnh sửa cân bằng chiến trường tháng 12",
    sourceUrl: "https://lienquan.garena.vn/tin-tuc/demo-patch-note",
    status: "pending",
    createdAt: "2026-12-07T06:00:00.000Z",
    changes: [
      {
        entityType: "hero",
        entitySlug: "tulen",
        entityName: "Tulen",
        changeType: "buff",
        target: "Chiêu 1 - Lôi Quang",
        summary: "Giảm tiêu hao năng lượng chiêu 1 ở các cấp đầu giúp dọn lính mượt hơn.",
        oldValue: "60",
        newValue: "50",
      },
      {
        entityType: "hero",
        entitySlug: "helen",
        entityName: "Helen",
        changeType: "nerf",
        target: "Chiêu 1 - Khúc Nhạc Rừng Sâu",
        summary: "Tăng nhẹ hồi chiêu ở cấp tối đa để giảm tần suất hồi máu cuối trận.",
        oldValue: "11s -> 8.5s",
        newValue: "11s -> 9.5s",
      },
    ],
  },
];

export const SEED_HEROES: HeroData[] =
  IMPORTED?.heroes && IMPORTED.heroes.length > 0
    ? IMPORTED.heroes
    : STARTER_HEROES;

export const SEED_ITEMS: ItemData[] =
  IMPORTED?.items && IMPORTED.items.length > 0
    ? IMPORTED.items
    : STARTER_ITEMS;

export const SEED_ARCANA: ArcanaData[] =
  IMPORTED?.arcana && IMPORTED.arcana.length > 0
    ? IMPORTED.arcana
    : STARTER_ARCANA;

export const SEED_ENCHANTMENTS: EnchantmentData[] =
  IMPORTED?.enchantments && IMPORTED.enchantments.length > 0
    ? IMPORTED.enchantments
    : STARTER_ENCHANTMENTS;

export const SEED_SPELLS: SpellData[] = (() => {
  if (!IMPORTED?.spells || IMPORTED.spells.length === 0) return DEFAULT_SPELLS;
  const importedBySlug = new Map(IMPORTED.spells.map((s) => [s.slug, s]));
  return DEFAULT_SPELLS.map((base) => {
    const alias =
      base.slug === "hoi-mau"
        ? importedBySlug.get("cap-cuu") || importedBySlug.get("hoi-mau")
        : base.slug === "gam-thet"
        ? importedBySlug.get("cuong-no") || importedBySlug.get("gam-thet")
        : importedBySlug.get(base.slug);
    if (!alias) return base;
    return {
      ...base,
      name: alias.name || base.name,
      cooldown: alias.cooldown || base.cooldown,
      unlockLevel: alias.unlockLevel ?? base.unlockLevel,
      description: alias.description || base.description,
      imageUrl: alias.imageUrl || base.imageUrl,
    };
  });
})();

