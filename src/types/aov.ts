export type HeroRole =
  | "Warrior"
  | "Assassin"
  | "Mage"
  | "Marksman"
  | "Tank"
  | "Support";

export type Lane = "Dark Slayer" | "Jungle" | "Mid" | "Abyssal Dragon" | "Support";

export type StatMap = {
  hp?: number;
  mana?: number;
  ad?: number;
  ap?: number;
  armor?: number;
  magicDef?: number;
  attackSpeedPct?: number;
  critChancePct?: number;
  critDamagePct?: number;
  cooldownReductionPct?: number;
  moveSpeed?: number;
  moveSpeedPct?: number;
  armorPierce?: number;
  armorPiercePct?: number;
  magicPierce?: number;
  magicPiercePct?: number;
  lifeStealPct?: number;
  magicLifeStealPct?: number;
  hpRegen5s?: number;
  manaRegen5s?: number;
};

export interface HeroSkillData {
  slot: "passive" | "skill_1" | "skill_2" | "ultimate";
  name: string;
  cooldown: string;
  manaCost: string;
  description: string;
  tags: string[];
  imageUrl?: string;
}

export type HeroBaseStats = {
  hp: number;
  hpPerLevel: number;
  mana: number;
  manaPerLevel: number;
  ad: number;
  adPerLevel: number;
  armor: number;
  armorPerLevel: number;
  magicDef: number;
  magicDefPerLevel: number;
  attackSpeedPct: number;
  attackSpeedPerLevelPct: number;
  moveSpeed: number;
};

export interface BalanceLogData {
  id: string;
  patchVersion: string;
  changeType: "buff" | "nerf" | "adjust";
  target: string;
  summary: string;
  oldValue: string;
  newValue: string;
  createdAt: string;
}

export interface HeroData {
  id: string;
  slug: string;
  name: string;
  title: string;
  roles: HeroRole[];
  lanes: Lane[];
  difficulty: number;
  winRatePct: number;
  pickRatePct: number;
  banRatePct: number;
  tier: "S+" | "S" | "A" | "B" | "C";
  imageUrl?: string;
  baseStats: HeroBaseStats;
  skills: HeroSkillData[];
  balanceLogs: BalanceLogData[];
}

export type ItemCategory =
  | "Công"
  | "Phép"
  | "Thủ"
  | "Tốc chạy"
  | "Đi rừng"
  | "Phụ trợ"
  | "Trợ thủ";

export interface ItemData {
  id: string;
  slug: string;
  name: string;
  category: ItemCategory;
  tier: 1 | 2 | 3;
  price: number;
  imageUrl?: string;
  stats: StatMap;
  passives: string[];
  buildsFrom: string[];
}

export type ArcanaColor = "Đỏ" | "Tím" | "Xanh";

export interface ArcanaData {
  id: string;
  slug: string;
  name: string;
  color: ArcanaColor;
  tier: 1 | 2 | 3;
  imageUrl?: string;
  stats: StatMap;
  description: string;
}

export type EnchantmentRealm =
  | "Tháp Quang Minh"
  | "Vực Hỗn Mang"
  | "Thành Khởi Nguyên"
  | "Rừng Nguyên Sinh";

export interface EnchantmentData {
  id: string;
  slug: string;
  name: string;
  realm: EnchantmentRealm;
  slotLevel: 1 | 2 | 3;
  isMain: boolean;
  cooldown: string;
  effect: string;
  imageUrl?: string;
}

export interface SpellData {
  slug: string;
  name: string;
  cooldown: string;
  unlockLevel?: number;
  description: string;
  tip?: string;
  imageUrl: string;
}

export interface PatchDraftChange {
  entityType: "hero" | "item" | "enchantment";
  entitySlug: string;
  entityName: string;
  changeType: "buff" | "nerf" | "adjust";
  target: string;
  summary: string;
  oldValue: string;
  newValue: string;
}

export interface PatchDraftData {
  id: string;
  patchVersion: string;
  sourceTitle: string;
  sourceUrl: string;
  status: "pending" | "approved" | "rejected";
  changes: PatchDraftChange[];
  createdAt: string;
}

export interface PatchData {
  id: string;
  version: string;
  title: string;
  releasedAt: string;
  notesUrl: string;
}
