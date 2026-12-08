import type {
  ArcanaColor,
  ArcanaData,
  EnchantmentData,
  EnchantmentRealm,
  HeroData,
  ItemData,
  SpellData,
  StatMap,
} from "@/types/aov";
import { calculateHeroStats, type ArcanaSelection } from "@/lib/stats-calculator";
import { DEFAULT_SPELLS } from "@/lib/spells-catalog";

export type TeamMode = "team5" | "versus";
export type TeamSide = "blue" | "red";
export type ArcanaMode = "single" | "cluster" | "individual";
export type RollStyle = "chaos" | "normal" | "optimal";

export interface SummonerSpell {
  slug: string;
  name: string;
  cooldown: string;
  description: string;
  imageUrl: string;
  fallbackImageUrl: string;
}

export type RandomLane =
  | "ĐI RỪNG"
  | "ĐƯỜNG TÀ THẦN"
  | "ĐƯỜNG GIỮA"
  | "ĐƯỜNG RỒNG"
  | "TRỢ THỦ";

export interface EnchantmentSetup {
  mainRealm: EnchantmentRealm;
  mainSlots: [EnchantmentData, EnchantmentData, EnchantmentData];
  subRealm: EnchantmentRealm;
  subSlots: [EnchantmentData, EnchantmentData];
}

export interface ArcanaColorSetup {
  color: ArcanaColor;
  /** Grouped slots (e.g. 10x, or 5x+5x, or merged duplicates). */
  groups: { arcana: ArcanaData; count: number }[];
  /** Non-empty only in "individual" mode when all 10 rolled arcana are distinct. */
  distinctTen?: ArcanaData[];
}

export interface ArcanaBuildSetup {
  mode: ArcanaMode;
  red: ArcanaColorSetup;
  purple: ArcanaColorSetup;
  green: ArcanaColorSetup;
  totalStats: Required<StatMap>;
}

export interface PlayerLocks {
  hero: boolean;
  lane: boolean;
  items: [boolean, boolean, boolean, boolean, boolean, boolean];
  spell: boolean;
  mainEnchantment: boolean;
  subEnchantment: boolean;
  arcanaRed: boolean;
  arcanaPurple: boolean;
  arcanaGreen: boolean;
}

export interface ItemSubstitutionSuggestion {
  itemSlug: string;
  itemName: string;
  replacesItemName: string;
  condition: string;
}

export interface OptimizationInsight {
  summary: string;
  itemBuildSummary: string;
  itemSubstitutions: ItemSubstitutionSuggestion[];
  spell: {
    reason: string;
    alternatives: { vsEnemy: string; pickName: string }[];
  };
  enchantmentMainReason: string;
  enchantmentSubReason: string;
  arcanaRedReason: string;
  arcanaPurpleReason: string;
  arcanaGreenReason: string;
}

export interface PlayerLoadout {
  id: string;
  playerName: string;
  team: TeamSide;
  hero: HeroData;
  lane: RandomLane;
  spell: SummonerSpell;
  items: ItemData[];
  enchantments: EnchantmentSetup;
  arcana: ArcanaBuildSetup;
  locks: PlayerLocks;
  optimization?: OptimizationInsight;
  bonusStats: {
    hp: number;
    ad: number;
    ap: number;
    armor: number;
    magicDef: number;
    attackSpeedPct: number;
    critChancePct: number;
    cooldownReductionPct: number;
    moveSpeed: number;
    magicPierce: number;
    lifeStealPct: number;
    totalGoldCost: number;
  };
  lv15MaxStats: ReturnType<typeof calculateHeroStats>;
}

export interface RandomHistoryEntry {
  id: string;
  seed: string;
  createdAt: string;
  teamMode: TeamMode;
  players: PlayerLoadout[];
  activePlayerId: string;
}

export const RANDOM_LANES: RandomLane[] = [
  "ĐI RỪNG",
  "ĐƯỜNG TÀ THẦN",
  "ĐƯỜNG GIỮA",
  "ĐƯỜNG RỒNG",
  "TRỢ THỦ",
];

export const SUMMONER_SPELLS: SummonerSpell[] = DEFAULT_SPELLS.map((sp) => ({
  slug: sp.slug,
  name: sp.name,
  cooldown: sp.cooldown,
  description: sp.description,
  imageUrl: sp.imageUrl,
  fallbackImageUrl: sp.imageUrl,
}));

const REALMS: EnchantmentRealm[] = [
  "Tháp Quang Minh",
  "Vực Hỗn Mang",
  "Thành Khởi Nguyên",
  "Rừng Nguyên Sinh",
];

export function createDefaultLocks(): PlayerLocks {
  return {
    hero: false,
    lane: false,
    items: [false, false, false, false, false, false],
    spell: false,
    mainEnchantment: false,
    subEnchantment: false,
    arcanaRed: false,
    arcanaPurple: false,
    arcanaGreen: false,
  };
}

/** Generates a short human-readable seed code. */
export function generateSeedCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "AOV-";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

/** Deterministic PRNG (Mulberry32) seeded from any string. */
export function createRng(seedStr: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let state = h >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickOne<T>(arr: T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function shuffle<T>(arr: T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function isBootItem(item: ItemData): boolean {
  return item.category === "Tốc chạy";
}

export function isJungleItem(item: ItemData): boolean {
  return item.category === "Đi rừng";
}

export function isSupportItem(item: ItemData): boolean {
  return item.category === "Phụ trợ" || item.category === "Trợ thủ";
}

export function hasSupportItemInBuild(items: ItemData[]): boolean {
  return items.some(isSupportItem);
}

function normalizeSpellSlug(nameOrSlug: string): string {
  return String(nameOrSlug || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const SPELL_SLUG_ALIASES: Record<string, string> = {
  "cap-cuu": "hoi-mau",
  "chua-tri": "hoi-mau",
  "cuong-no": "gam-thet",
};

/**
 * Merges imported/fetched official spell icons (e.g. from MLuc24/lien-quan-data spells.json)
 * onto SUMMONER_SPELLS while keeping crisp local SVG fallback URLs.
 */
export function resolveSpellCatalog(
  rawSpells?: Array<Partial<SpellData> & { icon?: string; image?: string }>
): SummonerSpell[] {
  if (!rawSpells || rawSpells.length === 0) return SUMMONER_SPELLS;
  const bySlug = new Map<
    string,
    { name?: string; icon?: string; cooldown?: string; description?: string }
  >();
  for (const s of rawSpells) {
    const rawKey = normalizeSpellSlug(s.slug || s.name || "");
    const canonicalKey = SPELL_SLUG_ALIASES[rawKey] ?? rawKey;
    const icon = s.imageUrl || s.icon || s.image;
    if (canonicalKey) {
      bySlug.set(canonicalKey, {
        name: s.name,
        icon,
        cooldown: s.cooldown,
        description: s.description,
      });
    }
  }
  return SUMMONER_SPELLS.map((base) => {
    const matched = bySlug.get(base.slug);
    if (!matched) return base;
    return {
      ...base,
      name: matched.name || base.name,
      imageUrl: matched.icon || base.imageUrl,
      cooldown: matched.cooldown ? String(matched.cooldown) : base.cooldown,
      description: matched.description || base.description,
    };
  });
}

/**
 * Rolls summoner spell respecting the Jungle -> Trừng Trị lock rule.
 */
export function rollSpellForLane(
  lane: RandomLane,
  rng: () => number,
  excludeSlug?: string,
  catalog: SummonerSpell[] = SUMMONER_SPELLS
): SummonerSpell {
  const trungTri =
    catalog.find((s) => s.slug === "trung-tri") ?? catalog[0];
  if (lane === "ĐI RỪNG") return trungTri;
  const nonJungle = catalog.filter(
    (s) => s.slug !== "trung-tri" && s.slug !== excludeSlug
  );
  return pickOne(
    nonJungle.length > 0
      ? nonJungle
      : catalog.filter((s) => s.slug !== "trung-tri"),
    rng
  );
}

function getEligibleMainItems(
  allItems: ItemData[],
  spell: SummonerSpell,
  lane: RandomLane,
  teamAlreadyHasSupport: boolean,
  alreadyHasSupportInBuild: boolean,
  alreadyHasJungleInBuild: boolean,
  isMage?: boolean,
  filterByType?: boolean,
  forceJungle?: boolean
): ItemData[] {
  return allItems.filter((item) => {
    if (isBootItem(item)) return false;
    if (item.tier !== 3) return false;
    if (isJungleItem(item)) {
      if (lane !== "ĐI RỪNG") return false;
      if (alreadyHasJungleInBuild) return false;
      if (forceJungle === false) return false;
    } else {
      if (forceJungle === true) return false;
    }
    if (isSupportItem(item)) {
      if (lane !== "TRỢ THỦ") return false;
      if (teamAlreadyHasSupport || alreadyHasSupportInBuild) return false;
    }
    if (filterByType && isMage !== undefined) {
      if (isMage && item.category === "Công") return false;
      if (!isMage && item.category === "Phép") return false;
    }
    return true;
  });
}

function getBootPool(allItems: ItemData[]): ItemData[] {
  const boots = allItems.filter((i) => isBootItem(i) && i.tier === 2);
  return boots.length > 0 ? boots : allItems.filter(isBootItem);
}

/**
 * Replaces high-CDR items (preferring unlocked slots) until combined CDR <= 40%.
 */
export function enforceCdrOnItems(
  currentItems: ItemData[],
  allItems: ItemData[],
  spell: SummonerSpell,
  lane: RandomLane,
  teamAlreadyHasSupport: boolean,
  arcanaCdr: number,
  rng: () => number,
  lockedItems?: boolean[],
  isMage?: boolean,
  filterByType?: boolean
): ItemData[] {
  const items = [...currentItems];
  const calcCdr = (list: ItemData[]) =>
    arcanaCdr +
    list.reduce((sum, it) => sum + (it.stats.cooldownReductionPct ?? 0), 0);

  let guard = 0;
  while (calcCdr(items) > 40 && guard < 16) {
    guard++;
    // Prefer unlocked non-boot CDR items -> unlocked boot CDR -> any non-boot CDR -> any boot CDR
    const candidatesIdx = [
      items.findIndex(
        (it, idx) =>
          idx > 0 && !lockedItems?.[idx] && (it.stats.cooldownReductionPct ?? 0) > 0
      ),
      items.findIndex(
        (it, idx) =>
          idx === 0 && !lockedItems?.[0] && (it.stats.cooldownReductionPct ?? 0) > 0
      ),
      items.findIndex(
        (it, idx) => idx > 0 && (it.stats.cooldownReductionPct ?? 0) > 0
      ),
      items.findIndex((it) => (it.stats.cooldownReductionPct ?? 0) > 0),
    ];
    const targetIdx = candidatesIdx.find((i) => i !== -1) ?? -1;
    if (targetIdx === -1) break;

    if (targetIdx === 0) {
      const noCdrBoots = getBootPool(allItems).filter(
        (i) => (i.stats.cooldownReductionPct ?? 0) === 0
      );
      if (noCdrBoots.length > 0) {
        items[0] = pickOne(noCdrBoots, rng);
      } else {
        break;
      }
    } else {
      const others = items.filter((_, idx) => idx !== targetIdx);
      const hasSupport = others.some(isSupportItem);
      const hasJungle = others.some(isJungleItem);
      const usedSlugs = new Set(others.map((i) => i.slug));

      const pool = getEligibleMainItems(
        allItems,
        spell,
        lane,
        teamAlreadyHasSupport,
        hasSupport,
        hasJungle,
        isMage,
        filterByType
      ).filter(
        (i) => (i.stats.cooldownReductionPct ?? 0) === 0 && !usedSlugs.has(i.slug)
      );

      if (pool.length > 0) {
        items[targetIdx] = pickOne(pool, rng);
      } else {
        break;
      }
    }
  }

  return items;
}

/**
 * Rolls 6 items (preserving any locked item slots if provided) with all constraints.
 */
export function rollSixItems(
  allItems: ItemData[],
  spell: SummonerSpell,
  lane: RandomLane,
  teamAlreadyHasSupport: boolean,
  arcanaCdr: number,
  rng: () => number,
  existingItems?: ItemData[],
  lockedItems?: boolean[],
  isMage?: boolean,
  filterByType?: boolean
): ItemData[] {
  const bootPool = getBootPool(allItems);
  const picked: ItemData[] = [];

  // Slot 0: Boots
  if (lockedItems?.[0] && existingItems?.[0]) {
    picked.push(existingItems[0]);
  } else if (bootPool.length > 0) {
    picked.push(pickOne(bootPool, rng));
  }

  let dupChance = 0.036;
  let duplicateAllowed = true;

  for (let slot = 1; slot < 6; slot++) {
    if (lockedItems?.[slot] && existingItems?.[slot]) {
      const lockedItem = existingItems[slot];
      const invalidSupport = isSupportItem(lockedItem) && lane !== "TRỢ THỦ";
      const invalidJungle = isJungleItem(lockedItem) && lane !== "ĐI RỪNG";
      if (!invalidSupport && !invalidJungle) {
        picked.push(lockedItem);
        continue;
      }
    }

    const hasSupport = picked.some(isSupportItem);
    const hasJungle = picked.some(isJungleItem);

    let unlockedRemaining = 0;
    for (let s = slot + 1; s < 6; s++) {
      if (!lockedItems?.[s]) unlockedRemaining++;
    }

    let forceJungle: boolean | undefined = undefined;
    if (lane === "ĐI RỪNG" && !hasJungle && unlockedRemaining === 0) {
      forceJungle = true;
    }

    const eligiblePool = getEligibleMainItems(
      allItems,
      spell,
      lane,
      teamAlreadyHasSupport,
      hasSupport,
      hasJungle,
      isMage,
      filterByType,
      forceJungle
    );

    const duplicableOwned = picked
      .slice(1)
      .filter((i) => !isSupportItem(i) && !isJungleItem(i) && !isBootItem(i));

    const pickedSlugs = new Set(picked.map((i) => i.slug));
    const freshPool = eligiblePool.filter((i) => !pickedSlugs.has(i.slug));

    let nextItem: ItemData | undefined;
    if (duplicateAllowed && duplicableOwned.length > 0 && rng() < dupChance) {
      nextItem = pickOne(duplicableOwned, rng);
      duplicateAllowed = false;
    } else if (freshPool.length > 0) {
      nextItem = pickOne(freshPool, rng);
    } else if (eligiblePool.length > 0) {
      nextItem = pickOne(eligiblePool, rng);
    }

    if (nextItem) picked.push(nextItem);
  }

  return enforceCdrOnItems(
    picked,
    allItems,
    spell,
    lane,
    teamAlreadyHasSupport,
    arcanaCdr,
    rng,
    lockedItems,
    isMage,
    filterByType
  );
}

export function rollMainEnchantmentRealm(
  allEnchantments: EnchantmentData[],
  rng: () => number,
  excludeRealm?: EnchantmentRealm
): {
  mainRealm: EnchantmentRealm;
  mainSlots: [EnchantmentData, EnchantmentData, EnchantmentData];
} {
  const realms = excludeRealm
    ? REALMS.filter((r) => r !== excludeRealm)
    : REALMS;
  const mainRealm = pickOne(realms, rng);
  const mainPool = allEnchantments.filter((e) => e.realm === mainRealm);

  const lv1 = mainPool.filter((e) => e.slotLevel === 1);
  const lv2 = mainPool.filter((e) => e.slotLevel === 2);
  const lv3 = mainPool.filter((e) => e.slotLevel === 3);

  return {
    mainRealm,
    mainSlots: [
      pickOne(lv1.length ? lv1 : mainPool, rng),
      pickOne(lv2.length ? lv2 : mainPool, rng),
      pickOne(lv3.length ? lv3 : mainPool, rng),
    ],
  };
}

export function rollSubEnchantmentRealm(
  allEnchantments: EnchantmentData[],
  mainRealm: EnchantmentRealm,
  rng: () => number
): {
  subRealm: EnchantmentRealm;
  subSlots: [EnchantmentData, EnchantmentData];
} {
  const subRealms = REALMS.filter((r) => r !== mainRealm);
  const subRealm = pickOne(subRealms, rng);
  const subPool = allEnchantments.filter(
    (e) => e.realm === subRealm && (e.slotLevel === 1 || e.slotLevel === 2)
  );
  const s1 = pickOne(subPool, rng);
  const remainingSub = subPool.filter((e) => e.slug !== s1.slug);
  const s2 = remainingSub.length > 0 ? pickOne(remainingSub, rng) : s1;

  return {
    subRealm,
    subSlots: [s1, s2],
  };
}

export function rollEnchantments(
  allEnchantments: EnchantmentData[],
  rng: () => number
): EnchantmentSetup {
  const main = rollMainEnchantmentRealm(allEnchantments, rng);
  const sub = rollSubEnchantmentRealm(allEnchantments, main.mainRealm, rng);
  return { ...main, ...sub };
}

function emptyStatMap(): Required<StatMap> {
  return {
    hp: 0,
    mana: 0,
    ad: 0,
    ap: 0,
    armor: 0,
    magicDef: 0,
    attackSpeedPct: 0,
    critChancePct: 0,
    critDamagePct: 0,
    cooldownReductionPct: 0,
    moveSpeed: 0,
    moveSpeedPct: 0,
    armorPierce: 0,
    armorPiercePct: 0,
    magicPierce: 0,
    magicPiercePct: 0,
    lifeStealPct: 0,
    magicLifeStealPct: 0,
    hpRegen5s: 0,
    manaRegen5s: 0,
  };
}

export function rollColorSetup(
  color: ArcanaColor,
  allArcana: ArcanaData[],
  mode: ArcanaMode,
  rng: () => number
): ArcanaColorSetup {
  const tier3 = allArcana.filter((a) => a.tier === 3);
  const source = tier3.length > 0 ? tier3 : allArcana;
  const pool = source.filter((a) => a.color === color);

  if (pool.length === 0) {
    return { color, groups: [] };
  }

  if (mode === "single") {
    return { color, groups: [{ arcana: pickOne(pool, rng), count: 10 }] };
  }

  if (mode === "cluster") {
    const ratios: [number, number][] = [
      [5, 5],
      [6, 4],
      [7, 3],
    ];
    const [c1, c2] = pickOne(ratios, rng);
    const shuffled = shuffle(pool, rng);
    const a1 = shuffled[0];
    const a2 = shuffled[1] ?? shuffled[0];
    if (a1.slug === a2.slug) {
      return { color, groups: [{ arcana: a1, count: 10 }] };
    }
    return {
      color,
      groups: [
        { arcana: a1, count: c1 },
        { arcana: a2, count: c2 },
      ],
    };
  }

  // "individual" mode: roll 10 individual stones and merge duplicates
  const rolled: ArcanaData[] = [];
  for (let i = 0; i < 10; i++) {
    rolled.push(pickOne(pool, rng));
  }

  const counts = new Map<string, { arcana: ArcanaData; count: number }>();
  for (const r of rolled) {
    const existing = counts.get(r.slug);
    if (existing) existing.count += 1;
    else counts.set(r.slug, { arcana: r, count: 1 });
  }

  const groups = Array.from(counts.values());
  return {
    color,
    groups,
    distinctTen: groups.length === 10 ? rolled : undefined,
  };
}

export function sumColorStats(
  groups: { arcana: ArcanaData; count: number }[]
): Required<StatMap> {
  const total = emptyStatMap();
  for (const { arcana, count } of groups) {
    for (const [k, v] of Object.entries(arcana.stats) as [keyof StatMap, number][]) {
      if (typeof v === "number") {
        total[k] = Number((total[k] + v * count).toFixed(2));
      }
    }
  }
  return total;
}

export function sumArcanaStats(
  red: ArcanaColorSetup,
  purple: ArcanaColorSetup,
  green: ArcanaColorSetup
): Required<StatMap> {
  return sumColorStats([...red.groups, ...purple.groups, ...green.groups]);
}

export function rollArcanaBuild(
  allArcana: ArcanaData[],
  mode: ArcanaMode,
  rng: () => number
): ArcanaBuildSetup {
  const red = rollColorSetup("Đỏ", allArcana, mode, rng);
  const purple = rollColorSetup("Tím", allArcana, mode, rng);
  const green = rollColorSetup("Xanh", allArcana, mode, rng);

  return {
    mode,
    red,
    purple,
    green,
    totalStats: sumArcanaStats(red, purple, green),
  };
}

export function computeLoadoutStats(
  hero: HeroData,
  items: ItemData[],
  arcana: ArcanaBuildSetup
) {
  const bonus = emptyStatMap();
  let totalGoldCost = 0;

  for (const item of items) {
    totalGoldCost += item.price;
    for (const [k, v] of Object.entries(item.stats) as [keyof StatMap, number][]) {
      if (typeof v === "number") bonus[k] += v;
    }
  }

  for (const [k, v] of Object.entries(arcana.totalStats) as [keyof StatMap, number][]) {
    if (typeof v === "number") bonus[k] += v;
  }

  const hasHecate = items.some(
    (i) => i.slug === "vuong-mien-hecate" || i.name.toLowerCase().includes("hecate")
  );
  const effectiveAp = hasHecate ? Math.round(bonus.ap * 1.35) : Math.round(bonus.ap);
  const effectiveCdr = Math.min(40, Number(bonus.cooldownReductionPct.toFixed(1)));

  const arcanaSelections: ArcanaSelection[] = [
    ...arcana.red.groups,
    ...arcana.purple.groups,
    ...arcana.green.groups,
  ];
  const lv15MaxStats = calculateHeroStats(hero, 15, items, arcanaSelections);

  const flatMove = bonus.moveSpeed;
  const pctMoveBonus = Math.round(
    (hero.baseStats.moveSpeed + flatMove) * (bonus.moveSpeedPct / 100)
  );

  return {
    bonusStats: {
      hp: Math.round(bonus.hp),
      ad: Math.round(bonus.ad),
      ap: effectiveAp,
      armor: Math.round(bonus.armor),
      magicDef: Math.round(bonus.magicDef),
      attackSpeedPct: Number(bonus.attackSpeedPct.toFixed(1)),
      critChancePct: Math.min(100, Number(bonus.critChancePct.toFixed(1))),
      cooldownReductionPct: effectiveCdr,
      moveSpeed: Math.round(flatMove + pctMoveBonus),
      magicPierce: Math.round(bonus.magicPierce),
      lifeStealPct: Number(bonus.lifeStealPct.toFixed(1)),
      totalGoldCost,
    },
    lv15MaxStats,
  };
}

/**
 * Returns true if the hero meta-fits the requested RandomLane.
 */
export function doesHeroFitLane(hero: HeroData, targetLane: RandomLane): boolean {
  if (pickOptimalLane(hero) === targetLane) return true;
  const slug = hero.slug.toLowerCase();
  const roles = hero.roles;
  const lanes = hero.lanes;

  switch (targetLane) {
    case "ĐI RỪNG":
      return lanes.includes("Jungle");
    case "ĐƯỜNG GIỮA":
      return lanes.includes("Mid") || roles.includes("Mage");
    case "ĐƯỜNG RỒNG":
      return lanes.includes("Abyssal Dragon") || roles.includes("Marksman");
    case "TRỢ THỦ":
      return roles.includes("Support") || roles.includes("Tank");
    case "ĐƯỜNG TÀ THẦN":
      return (
        roles.includes("Warrior") ||
        [
          "airi",
          "ryoma",
          "zuka",
          "omen",
          "arthur",
          "taara",
          "skud",
          "maloch",
          "max",
          "roxie",
          "veres",
          "yena",
        ].includes(slug)
      );
  }
}

/**
 * Picks a random hero from `availableHeroes` suited for `lane`.
 */
export function pickHeroForLane(
  lane: RandomLane,
  availableHeroes: HeroData[],
  rng: () => number
): HeroData | undefined {
  const primary = availableHeroes.filter((h) => pickOptimalLane(h) === lane);
  if (primary.length > 0) return pickOne(primary, rng);
  const flex = availableHeroes.filter((h) => doesHeroFitLane(h, lane));
  if (flex.length > 0) return pickOne(flex, rng);
  return availableHeroes.length > 0 ? pickOne(availableHeroes, rng) : undefined;
}

/**
 * Assigns up to 5 distinct standard lanes per team in `Random Bình Thường` mode,
 * honoring locked lanes and pre-reserved teammate lanes.
 */
export function assignTeamNormalLanes(
  count: number,
  rng: () => number,
  lockedLanesByIndex?: Map<number, RandomLane>,
  preReservedLanes?: Set<RandomLane>
): RandomLane[] {
  const taken = new Set<RandomLane>(preReservedLanes ?? []);
  const result: (RandomLane | undefined)[] = Array.from({ length: count });

  lockedLanesByIndex?.forEach((lane, idx) => {
    if (idx >= 0 && idx < count) {
      result[idx] = lane;
      taken.add(lane);
    }
  });

  const shuffledPool = shuffle([...RANDOM_LANES], rng);
  const remainingPool = shuffledPool.filter((l) => !taken.has(l));

  for (let i = 0; i < count; i++) {
    if (result[i]) continue;
    if (remainingPool.length > 0) {
      const next = remainingPool.shift()!;
      result[i] = next;
      taken.add(next);
    } else {
      result[i] = shuffledPool[i % shuffledPool.length];
    }
  }

  return result as RandomLane[];
}

/**
 * Builds or re-rolls a single PlayerLoadout while respecting any locked slots.
 */
export function buildSingleLoadout(params: {
  id: string;
  playerName: string;
  team: TeamSide;
  heroes: HeroData[];
  items: ItemData[];
  arcana: ArcanaData[];
  enchantments: EnchantmentData[];
  arcanaMode: ArcanaMode;
  usedHeroSlugsInTeam: Set<string>;
  teamAlreadyHasSupport: boolean;
  rng: () => number;
  existing?: PlayerLoadout;
  spellsCatalog?: SummonerSpell[];
  rollStyle?: RollStyle;
  assignedLane?: RandomLane;
}): PlayerLoadout {
  const {
    id,
    playerName,
    team,
    heroes,
    items,
    arcana,
    enchantments,
    arcanaMode,
    usedHeroSlugsInTeam,
    teamAlreadyHasSupport,
    rng,
    existing,
    spellsCatalog = SUMMONER_SPELLS,
    rollStyle = "chaos",
    assignedLane,
  } = params;

  const locks = existing?.locks ?? createDefaultLocks();

  if (rollStyle === "normal" || rollStyle === "optimal") {
    const targetLane: RandomLane =
      locks.lane && existing
        ? existing.lane
        : assignedLane ??
          (locks.hero && existing ? pickOptimalLane(existing.hero) : pickOne(RANDOM_LANES, rng));

    let hero: HeroData;
    if (locks.hero && existing) {
      hero = existing.hero;
    } else {
      const availableHeroes = heroes.filter(
        (h) => !usedHeroSlugsInTeam.has(h.slug)
      );
      hero =
        pickHeroForLane(
          targetLane,
          availableHeroes.length > 0 ? availableHeroes : heroes,
          rng
        ) ?? pickOne(heroes, rng);
    }
    usedHeroSlugsInTeam.add(hero.slug);

    const isMage = hero.roles.includes("Mage");
    const filterItemsByType = rollStyle === "normal";

    const seedSpell =
      targetLane === "ĐI RỪNG"
        ? pickOptimalSpell(hero, "ĐI RỪNG", spellsCatalog)
        : existing?.spell ?? pickOptimalSpell(hero, targetLane, spellsCatalog);

    const seedItems =
      existing?.items && existing.items.length === 6
        ? existing.items
        : rollSixItems(
            items,
            seedSpell,
            targetLane,
            teamAlreadyHasSupport,
            0,
            rng,
            existing?.items,
            locks.items,
            isMage,
            filterItemsByType
          );
    const seedEnchantments =
      existing?.enchantments ??
      (() => {
        const main = rollMainEnchantmentRealm(enchantments, rng);
        const sub = rollSubEnchantmentRealm(enchantments, main.mainRealm, rng);
        return { ...main, ...sub };
      })();
    const redInit =
      existing?.arcana.red ?? rollColorSetup("Đỏ", arcana, arcanaMode, rng);
    const purpleInit =
      existing?.arcana.purple ?? rollColorSetup("Tím", arcana, arcanaMode, rng);
    const greenInit =
      existing?.arcana.green ?? rollColorSetup("Xanh", arcana, arcanaMode, rng);
    const seedArcana: ArcanaBuildSetup = existing?.arcana ?? {
      mode: arcanaMode,
      red: redInit,
      purple: purpleInit,
      green: greenInit,
      totalStats: sumArcanaStats(redInit, purpleInit, greenInit),
    };

    const seedStats = computeLoadoutStats(hero, seedItems, seedArcana);

    const draft: PlayerLoadout = {
      id,
      playerName,
      team,
      hero,
      lane: targetLane,
      spell: seedSpell,
      items: seedItems,
      enchantments: seedEnchantments,
      arcana: seedArcana,
      locks,
      ...seedStats,
    };

    if (rollStyle === "optimal") {
      return optimizeLoadout(
        draft,
        items,
        arcana,
        enchantments,
        teamAlreadyHasSupport,
        rng,
        spellsCatalog,
        targetLane
      );
    }

    return draft;
  }

  // 1. Hero
  let hero: HeroData;
  if (locks.hero && existing) {
    hero = existing.hero;
  } else {
    const availableHeroes = heroes.filter((h) => !usedHeroSlugsInTeam.has(h.slug));
    hero = pickOne(availableHeroes.length > 0 ? availableHeroes : heroes, rng);
  }
  usedHeroSlugsInTeam.add(hero.slug);

  // 2. Lane
  const lane: RandomLane =
    locks.lane && existing ? existing.lane : pickOne(RANDOM_LANES, rng);

  // 3. Spell (Jungle forces Trừng Trị)
  const spell: SummonerSpell =
    lane === "ĐI RỪNG"
      ? rollSpellForLane("ĐI RỪNG", rng, undefined, spellsCatalog)
      : locks.spell && existing && existing.spell.slug !== "trung-tri"
      ? existing.spell
      : rollSpellForLane(lane, rng, undefined, spellsCatalog);

  // 4. Arcana (respect per-color locks)
  const red =
    locks.arcanaRed && existing
      ? existing.arcana.red
      : rollColorSetup("Đỏ", arcana, arcanaMode, rng);
  const purple =
    locks.arcanaPurple && existing
      ? existing.arcana.purple
      : rollColorSetup("Tím", arcana, arcanaMode, rng);
  const green =
    locks.arcanaGreen && existing
      ? existing.arcana.green
      : rollColorSetup("Xanh", arcana, arcanaMode, rng);

  const arcanaSetup: ArcanaBuildSetup = {
    mode: arcanaMode,
    red,
    purple,
    green,
    totalStats: sumArcanaStats(red, purple, green),
  };

  // 5. Items (respect per-slot locks)
  const rolledItems = rollSixItems(
    items,
    spell,
    lane,
    teamAlreadyHasSupport,
    arcanaSetup.totalStats.cooldownReductionPct,
    rng,
    existing?.items,
    locks.items
  );

  // 6. Enchantments (respect main / sub locks)
  const mainEnch =
    locks.mainEnchantment && existing
      ? {
          mainRealm: existing.enchantments.mainRealm,
          mainSlots: existing.enchantments.mainSlots,
        }
      : rollMainEnchantmentRealm(
          enchantments,
          rng,
          locks.subEnchantment && existing
            ? existing.enchantments.subRealm
            : undefined
        );

  const subEnch =
    locks.subEnchantment &&
    existing &&
    existing.enchantments.subRealm !== mainEnch.mainRealm
      ? {
          subRealm: existing.enchantments.subRealm,
          subSlots: existing.enchantments.subSlots,
        }
      : rollSubEnchantmentRealm(enchantments, mainEnch.mainRealm, rng);

  const enchSetup: EnchantmentSetup = { ...mainEnch, ...subEnch };
  const { bonusStats, lv15MaxStats } = computeLoadoutStats(
    hero,
    rolledItems,
    arcanaSetup
  );

  return {
    id,
    playerName,
    team,
    hero,
    lane,
    spell,
    items: rolledItems,
    enchantments: enchSetup,
    arcana: arcanaSetup,
    locks,
    bonusStats,
    lv15MaxStats,
  };
}

/** Re-rolls only a single item slot (0 = Boots, 1..5 = Tier 3) respecting all game rules. */
export function rerollSingleItemSlot(
  player: PlayerLoadout,
  slotIndex: number,
  allItems: ItemData[],
  teamAlreadyHasSupport: boolean,
  rng: () => number
): PlayerLoadout {
  const nextItems = [...player.items];

  if (slotIndex === 0) {
    const bootPool = getBootPool(allItems).filter(
      (b) => b.slug !== nextItems[0]?.slug
    );
    const pool = bootPool.length > 0 ? bootPool : getBootPool(allItems);
    if (pool.length > 0) nextItems[0] = pickOne(pool, rng);
  } else {
    const others = nextItems.filter((_, idx) => idx !== slotIndex);
    const hasSupport = others.some(isSupportItem);
    const hasJungle = others.some(isJungleItem);
    const pool = getEligibleMainItems(
      allItems,
      player.spell,
      player.lane,
      teamAlreadyHasSupport,
      hasSupport,
      hasJungle
    ).filter((i) => i.slug !== nextItems[slotIndex]?.slug);

    if (pool.length > 0) {
      nextItems[slotIndex] = pickOne(pool, rng);
    }
  }

  const lockedMask = player.locks.items.map((locked, idx) =>
    idx === slotIndex ? true : locked
  );
  const finalItems = enforceCdrOnItems(
    nextItems,
    allItems,
    player.spell,
    player.lane,
    teamAlreadyHasSupport,
    player.arcana.totalStats.cooldownReductionPct,
    rng,
    lockedMask
  );

  const stats = computeLoadoutStats(player.hero, finalItems, player.arcana);
  return { ...player, items: finalItems, optimization: undefined, ...stats };
}

function pickMetaSlot(
  preferredSlugs: string[],
  pool: ItemData[],
  excludeSlugs: Set<string>
): ItemData | undefined {
  for (const slug of preferredSlugs) {
    if (excludeSlugs.has(slug)) continue;
    const found = pool.find((i) => i.slug === slug);
    if (found) return found;
  }
  return pool.find((i) => !excludeSlugs.has(i.slug));
}

function pickOptimalEnchantments(
  loadout: PlayerLoadout,
  allEnchantments: EnchantmentData[],
  rng: () => number
): EnchantmentSetup {
  const roles = loadout.hero.roles;
  const isMage = roles.includes("Mage");
  const isMarksman = roles.includes("Marksman");
  const isAssassin = roles.includes("Assassin");
  const isTankOrSup = roles.includes("Tank") || roles.includes("Support");

  const findEnch = (
    realm: EnchantmentRealm,
    level: 1 | 2 | 3,
    preferredNames: string[]
  ): EnchantmentData => {
    const pool = allEnchantments.filter(
      (e) => e.realm === realm && e.slotLevel === level
    );
    for (const name of preferredNames) {
      const hit = pool.find((e) =>
        e.name.toLowerCase().includes(name.toLowerCase())
      );
      if (hit) return hit;
    }
    return pool[0] ?? allEnchantments.find((e) => e.realm === realm) ?? allEnchantments[0];
  };

  let mainRealm: EnchantmentRealm = "Vực Hỗn Mang";
  let mainPref: [string[], string[], string[]] = [
    ["Dư ảnh", "Ma hỏa"],
    ["Cường công", "Cố thủ"],
    ["Đấu khí", "Ma tính"],
  ];

  if (isMage) {
    mainRealm = "Tháp Quang Minh";
    mainPref = [
      ["Tương phản", "Thánh châu", "Sung mãn"],
      ["Xuyên tâm", "Bí quyết"],
      ["Thần quang", "Thánh thuẫn"],
    ];
  } else if (isMarksman) {
    mainRealm = "Tháp Quang Minh";
    mainPref = [
      ["Tương phản", "Sung mãn"],
      ["Xuyên tâm", "Bí quyết"],
      ["Tinh linh", "Thần quang"],
    ];
  } else if (isAssassin) {
    mainRealm = "Vực Hỗn Mang";
    mainPref = [
      ["Dư ảnh", "Ma hỏa", "Hấp huyết"],
      ["Cường công", "Cố thủ"],
      ["Ma tính", "Ma chú"],
    ];
  } else if (isTankOrSup) {
    mainRealm = "Rừng Nguyên Sinh";
    mainPref = [
      ["Canh gác", "Nhạy bén"],
      ["Sinh tồn", "Bơm máu"],
      ["Mộc giáp", "Du hiệp", "Trói buộc"],
    ];
  }

  const mainData =
    loadout.locks.mainEnchantment
      ? {
          mainRealm: loadout.enchantments.mainRealm,
          mainSlots: loadout.enchantments.mainSlots,
        }
      : {
          mainRealm,
          mainSlots: [
            findEnch(mainRealm, 1, mainPref[0]),
            findEnch(mainRealm, 2, mainPref[1]),
            findEnch(mainRealm, 3, mainPref[2]),
          ] as [EnchantmentData, EnchantmentData, EnchantmentData],
        };

  let subRealm: EnchantmentRealm =
    mainData.mainRealm === "Thành Khởi Nguyên"
      ? "Vực Hỗn Mang"
      : "Thành Khởi Nguyên";
  let subPref: [string[], string[]] = [
    ["Quả cầu băng sương", "Mật ngữ"],
    ["Thợ săn", "Uy áp"],
  ];

  if (isTankOrSup && mainData.mainRealm !== "Thành Khởi Nguyên") {
    subRealm = "Thành Khởi Nguyên";
    subPref = [
      ["Mật ngữ", "Quả cầu băng sương"],
      ["Uy áp", "Thợ săn"],
    ];
  } else if (mainData.mainRealm === "Thành Khởi Nguyên") {
    subRealm = isMage || isMarksman ? "Tháp Quang Minh" : "Vực Hỗn Mang";
    subPref =
      subRealm === "Tháp Quang Minh"
        ? [["Tương phản", "Thánh châu"], ["Xuyên tâm"]]
        : [["Dư ảnh", "Ma hỏa"], ["Cường công"]];
  }

  const subData =
    loadout.locks.subEnchantment &&
    loadout.enchantments.subRealm !== mainData.mainRealm
      ? {
          subRealm: loadout.enchantments.subRealm,
          subSlots: loadout.enchantments.subSlots,
        }
      : (() => {
          const s1 = findEnch(subRealm, 1, subPref[0]);
          const s2 = findEnch(subRealm, 2, subPref[1]);
          return {
            subRealm,
            subSlots: (s1.slug !== s2.slug
              ? [s1, s2]
              : rollSubEnchantmentRealm(allEnchantments, mainData.mainRealm, rng)
                  .subSlots) as [EnchantmentData, EnchantmentData],
          };
        })();

  return { ...mainData, ...subData };
}

export function pickOptimalLane(hero: HeroData): RandomLane {
  const slug = hero.slug.toLowerCase();
  const roles = hero.roles;
  const lanes = hero.lanes;

  const JUNGLE_OVERRIDES = new Set([
    "kriknak",
    "nakroth",
    "murad",
    "quillen",
    "wukong",
    "butterfly",
    "aoi",
    "yan",
    "kaine",
    "keera",
    "paine",
    "zill",
    "sinestrea",
    "fennik",
    "elandorr",
    "lindis",
    "bright",
    "enigma",
    "astrid",
    "enzo",
    "batsy",
    "batman",
  ]);
  const DS_ASSASSIN_OVERRIDES = new Set(["airi", "ryoma", "zuka", "omen"]);
  const DS_TANK_OVERRIDES = new Set([
    "arthur",
    "taara",
    "skud",
    "maloch",
    "max",
    "roxie",
    "veres",
    "yena",
  ]);

  if (JUNGLE_OVERRIDES.has(slug)) return "ĐI RỪNG";
  if (roles.includes("Support")) return "TRỢ THỦ";
  if (roles.includes("Marksman")) {
    return lanes.includes("Jungle") ? "ĐI RỪNG" : "ĐƯỜNG RỒNG";
  }
  if (roles.includes("Mage")) {
    return lanes.includes("Jungle") ? "ĐI RỪNG" : "ĐƯỜNG GIỮA";
  }
  if (roles.includes("Assassin")) {
    if (DS_ASSASSIN_OVERRIDES.has(slug)) return "ĐƯỜNG TÀ THẦN";
    return lanes.includes("Dark Slayer") && !lanes.includes("Jungle")
      ? "ĐƯỜNG TÀ THẦN"
      : "ĐI RỪNG";
  }
  if (roles.includes("Tank")) {
    return DS_TANK_OVERRIDES.has(slug) ? "ĐƯỜNG TÀ THẦN" : "TRỢ THỦ";
  }
  if (lanes.includes("Jungle") && !lanes.includes("Dark Slayer")) return "ĐI RỪNG";
  return "ĐƯỜNG TÀ THẦN";
}

export function pickOptimalSpell(
  hero: HeroData,
  lane: RandomLane,
  catalog: SummonerSpell[]
): SummonerSpell {
  const bySlug = (s: string) =>
    catalog.find((sp) => sp.slug === s) ?? catalog[0];

  if (lane === "ĐI RỪNG") return bySlug("trung-tri");

  const slug = hero.slug.toLowerCase();
  const roles = hero.roles;

  if (lane === "TRỢ THỦ") {
    if (roles.includes("Tank")) {
      return slug === "toro" || slug === "mina" || slug === "arum"
        ? bySlug("suy-nhuoc")
        : bySlug("ngat-ngu");
    }
    return bySlug("hoi-mau"); // Cấp Cứu
  }

  if (roles.includes("Mage")) {
    if (slug === "lauriel") return bySlug("thanh-tay");
    return bySlug("toc-bien");
  }

  if (roles.includes("Marksman")) {
    if (slug === "hayate") return bySlug("thanh-tay");
    return bySlug("toc-bien");
  }

  // Đấu sĩ / Sát thủ đi Đường Tà Thần
  if (
    ["florentino", "allain", "kilgroth", "omen", "richter"].includes(slug)
  ) {
    return bySlug("toc-hanh");
  }
  if (["arthur", "taara", "maloch", "skud"].includes(slug)) {
    return bySlug("boc-pha");
  }
  return bySlug("toc-bien");
}

function buildItemSubstitutions(params: {
  isMage: boolean;
  isMarksman: boolean;
  isAssassin: boolean;
  isTankOrSup: boolean;
  equippedItems: ItemData[];
  allItems: ItemData[];
}): ItemSubstitutionSuggestion[] {
  const { isMage, isMarksman, isAssassin, isTankOrSup, equippedItems, allItems } =
    params;

  const equippedSlugs = new Set(equippedItems.map((i) => i.slug));
  const findItem = (slug: string, fallbackName: string) => {
    const found = allItems.find((i) => i.slug === slug);
    return { slug: found?.slug ?? slug, name: found?.name ?? fallbackName };
  };

  // Prefer replacing non-boot, non-jungle, non-support slots from back to front
  const replaceablePool = equippedItems
    .map((item, idx) => ({ item, idx }))
    .filter(
      ({ item, idx }) => idx > 0 && !isJungleItem(item) && !isSupportItem(item)
    );
  const fallbackPool = equippedItems
    .map((item, idx) => ({ item, idx }))
    .filter(({ idx }) => idx > 0);
  const targetPool = replaceablePool.length > 0 ? replaceablePool : fallbackPool;

  const usedTargetIndices = new Set<number>();
  const pickTargetName = (preferredSlugs: string[]): string => {
    for (const slug of preferredSlugs) {
      const hit = targetPool.find(
        (t) => t.item.slug === slug && !usedTargetIndices.has(t.idx)
      );
      if (hit) {
        usedTargetIndices.add(hit.idx);
        return hit.item.name;
      }
    }
    const unused = [...targetPool]
      .reverse()
      .find((t) => !usedTargetIndices.has(t.idx));
    if (unused) {
      usedTargetIndices.add(unused.idx);
      return unused.item.name;
    }
    return targetPool[targetPool.length - 1]?.item.name ?? equippedItems[5]?.name ?? "Ô đồ cuối";
  };

  const candidates: {
    slug: string;
    fallbackName: string;
    preferredReplaceSlugs: string[];
    condition: string;
  }[] = isMage
    ? [
        {
          slug: "sach-truy-hon",
          fallbackName: "Sách Truy Hồn",
          preferredReplaceSlugs: ["mat-na-berith", "bang-nhan-skadi", "truong-bung-no"],
          condition: "khi địch có nhiều hồi máu mạnh (Helen, Taara, Florentino, Lữ Bố...)",
        },
        {
          slug: "huan-chuong-troy",
          fallbackName: "Huân Chương Troy",
          preferredReplaceSlugs: ["quyen-truong-rhea", "qua-cau-bang-suong", "sach-thanh"],
          condition: "khi địch có Pháp sư dồn sát thương phép mạnh hoặc cấu rỉa phép nhiều",
        },
        {
          slug: "qua-cau-bang-suong",
          fallbackName: "Quả Cầu Băng Sương",
          preferredReplaceSlugs: ["sach-thanh", "bang-nhan-skadi", "truong-hon-mang"],
          condition: "khi địch có Sát thủ sốc sát thương áp sát (Nakroth, Paine, Keera...)",
        },
        {
          slug: "giap-ho-menh",
          fallbackName: "Giáp Hộ Mệnh",
          preferredReplaceSlugs: ["sach-thanh", "quyen-truong-rhea"],
          condition: "ở cuối trận đấu để có thêm mạng hồi sinh chống sốc sát thương",
        },
      ]
    : isTankOrSup
    ? [
        {
          slug: "khien-that-truyen",
          fallbackName: "Khiên Thất Truyền",
          preferredReplaceSlugs: ["ao-choang-bang-gia", "khien-huyen-thoai", "giap-thong-kho"],
          condition: "khi địch có nhiều Xạ thủ/Đấu sĩ đánh tay tốc đánh cao",
        },
        {
          slug: "huan-chuong-troy",
          fallbackName: "Huân Chương Troy",
          preferredReplaceSlugs: ["giap-gaia", "phu-chu-truong-sinh"],
          condition: "khi địch có Pháp sư cấu rỉa hoặc dồn sát thương phép mạnh",
        },
        {
          slug: "giap-ho-menh",
          fallbackName: "Giáp Hộ Mệnh",
          preferredReplaceSlugs: ["phu-chu-truong-sinh", "giap-thong-kho", "ao-choang-bang-gia"],
          condition: "ở cuối trận để câu kéo thêm nhịp giao tranh và bảo kê chủ lực",
        },
        {
          slug: "giap-thong-kho",
          fallbackName: "Giáp Thống Khổ",
          preferredReplaceSlugs: ["ao-choang-bang-gia", "khien-huyen-thoai"],
          condition: "khi địch có Xạ thủ bắn tay hoặc Sát thủ sát thương vật lý cao",
        },
      ]
    : [
        {
          slug: "dao-truy-hon",
          fallbackName: "Đao Truy Hồn",
          preferredReplaceSlugs: [
            "cung-ta-ma",
            "phuc-hop-kiem",
            "kiem-fafnir",
            "thuong-khung-kiem",
          ],
          condition: "khi địch có nhiều hồi máu mạnh (Helen, Taara, Florentino, Lữ Bố...)",
        },
        {
          slug: "huan-chuong-troy",
          fallbackName: "Huân Chương Troy",
          preferredReplaceSlugs: [
            "song-dao-bao-tap",
            "vuot-hung-tan",
            "thuong-khung-kiem",
            "ao-choang-bang-gia",
          ],
          condition: "khi địch có Pháp sư sốc sát thương phép mạnh",
        },
        {
          slug: "giap-ho-menh",
          fallbackName: "Giáp Hộ Mệnh",
          preferredReplaceSlugs: [
            "diet-than-cung",
            "nanh-fenrir",
            "liem-doat-menh",
            "kiem-muramasa",
          ],
          condition: "ở cuối trận để chống sốc sát thương và lật kèo giao tranh",
        },
        {
          slug: "kiem-muramasa",
          fallbackName: "Kiếm Muramasa",
          preferredReplaceSlugs: ["nanh-fenrir", "diet-than-cung", "thuong-xuyen-pha"],
          condition: "khi đội hình địch có 2+ Đỡ đòn / Đấu sĩ lên giáp vật lý dày",
        },
      ];

  const picked: ItemSubstitutionSuggestion[] = [];
  for (const cand of candidates) {
    if (picked.length >= 3) break;
    if (equippedSlugs.has(cand.slug)) continue;
    const itemInfo = findItem(cand.slug, cand.fallbackName);
    const replacesItemName = pickTargetName(cand.preferredReplaceSlugs);
    picked.push({
      itemSlug: itemInfo.slug,
      itemName: itemInfo.name,
      replacesItemName,
      condition: cand.condition,
    });
  }

  // Fallback check in case fewer than 3 were added (e.g. build already contained most candidates)
  if (picked.length < 3 && !isMarksman && !isAssassin && !equippedSlugs.has("giap-ho-menh")) {
    const ghm = findItem("giap-ho-menh", "Giáp Hộ Mệnh");
    picked.push({
      itemSlug: ghm.slug,
      itemName: ghm.name,
      replacesItemName: pickTargetName([]),
      condition: "ở cuối trận để tăng thêm mạng hồi sinh trong giao tranh tổng",
    });
  }

  return picked.slice(0, 3);
}

function buildOptimizationInsight(params: {
  hero: HeroData;
  lane: RandomLane;
  spell: SummonerSpell;
  items: ItemData[];
  allItems: ItemData[];
  enchantments: EnchantmentSetup;
  arcana: ArcanaBuildSetup;
}): OptimizationInsight {
  const { hero, lane, spell, items, allItems, enchantments, arcana } = params;
  const roles = hero.roles;
  const isMage = roles.includes("Mage");
  const isMarksman = roles.includes("Marksman");
  const isAssassin = roles.includes("Assassin");
  const isTankOrSup = roles.includes("Tank") || roles.includes("Support");

  const archetype = isMage
    ? "Pháp sư công phép - xuyên giáp phép"
    : isMarksman
    ? "Xạ thủ tốc đánh - chí mạng"
    : isAssassin
    ? "Sát thủ xuyên giáp - dồn sát thương"
    : isTankOrSup
    ? "Đỡ đòn / Trợ thủ chống chịu - bảo kê"
    : "Đấu sĩ công vật lý - càn lướt";

  const summary = `${archetype} (${lane})`;

  const coreNames = items
    .slice(1, 4)
    .map((i) => i.name)
    .join(", ");
  const hasBoot = items[0]?.name ?? "Giày";
  const itemBuildSummary = isMage
    ? `Lên ${hasBoot} kết hợp trục ${coreNames} giúp ${hero.name} tối ưu công phép, xuyên giáp phép và giữ Giảm hồi chiêu ≤ 40%.`
    : isMarksman
    ? `Lên ${hasBoot} cùng bộ ${coreNames} giúp ${hero.name} đạt ngưỡng tốc đánh (≤ 200%), chí mạng và bắn xuyên tuyến trước.`
    : isAssassin
    ? `Lên ${hasBoot} kèm ${coreNames} tối ưu xuyên giáp, dồn sát thương nhanh và giữ Giảm hồi chiêu ≤ 40%.`
    : isTankOrSup
    ? `Lên ${hasBoot} cùng ${coreNames} tăng máu, song giáp và khả năng mở giao tranh/bảo kê ở vị trí ${lane}.`
    : `Lên ${hasBoot} cùng ${coreNames} giúp ${hero.name} cân bằng sát thương càn lướt, chống chịu và giữ Giảm hồi chiêu ≤ 40%.`;

  const itemSubstitutions = buildItemSubstitutions({
    isMage,
    isMarksman,
    isAssassin,
    isTankOrSup,
    equippedItems: items,
    allItems,
  });

  const spellReason =
    lane === "ĐI RỪNG"
      ? "Đi Rừng bắt buộc mang Trừng Trị để ăn quái nhanh, tranh chấp Tà Thần/Rồng và mở khóa đồ đi rừng cấp 3."
      : spell.slug === "toc-bien"
      ? `${hero.name} ở ${lane} dùng Tốc Biến để tạo đột biến mở combo hoặc giữ vị trí thoát gank.`
      : spell.slug === "toc-hanh"
      ? `${hero.name} cần Tốc Hành để thả diều, bám mục tiêu liên tục và chống làm chậm trong giao tranh dài.`
      : spell.slug === "thanh-tay"
      ? `${hero.name} mang Thanh Tẩy để hóa giải khống chế thường (lưu ý không giải được áp chế của Bonnie, Arum, Aleister).`
      : spell.slug === "hoi-mau"
      ? `${hero.name} đi Trợ Thủ dùng Cấp Cứu để hồi máu và tăng tốc bảo kê chủ lực.`
      : `${spell.name} giúp ${hero.name} tối ưu trao đổi chiêu thức và áp lực giao tranh ở ${lane}.`;

  // Strictly max 2 situational spells; hard rule: Bonnie, Arum, Aleister ultimates are suppression (cannot be cleansed by Thanh Tẩy)
  const spellAlternatives: { vsEnemy: string; pickName: string }[] = (() => {
    if (lane === "ĐI RỪNG") return [];

    const list: { vsEnemy: string; pickName: string }[] = [];
    if (spell.slug !== "thanh-tay") {
      list.push({
        vsEnemy:
          "Địch nhiều khống chế thường (Veera, Gildur, Krixi, Mina...) — không giải được trói áp chế của Bonnie, Arum, Aleister",
        pickName: "Thanh Tẩy",
      });
    }

    if (isMarksman) {
      if (spell.slug !== "toc-bien") {
        list.push({
          vsEnemy:
            "Địch có sát thủ/áp chế cứng (Bonnie, Arum, Aleister, Paine...) cần giữ khoảng cách hoặc né tầm chiêu",
          pickName: "Tốc Biến",
        });
      }
      if (spell.slug !== "toc-hanh") {
        list.push({
          vsEnemy: "Địch nhiều làm chậm, cần thả diều giữ nhịp bắn liên tục",
          pickName: "Tốc Hành",
        });
      }
      if (spell.slug !== "suy-nhuoc") {
        list.push({
          vsEnemy: "Địch nhiều sát thủ lao vào sốc sát thương tầm gần",
          pickName: "Suy Nhược",
        });
      }
    } else if (isMage) {
      if (spell.slug !== "toc-bien") {
        list.push({
          vsEnemy:
            "Cần giữ vị trí an toàn tránh tầm trói áp chế (Bonnie, Arum, Aleister) hoặc tạo góc mở combo bất ngờ",
          pickName: "Tốc Biến",
        });
      }
      if (spell.slug !== "ma-chung-hac-am") {
        list.push({
          vsEnemy: "Cần dồn combo liên hoàn, giảm hồi chiêu và tạo lá chắn tay đôi",
          pickName: "Ma Chủng Hắc Ám",
        });
      }
      if (spell.slug !== "toc-hanh") {
        list.push({
          vsEnemy: "Địch cơ động cao, cần giữ tầm thả diều tung chiêu",
          pickName: "Tốc Hành",
        });
      }
    } else if (isTankOrSup) {
      if (spell.slug !== "suy-nhuoc") {
        list.push({
          vsEnemy: "Địch có sát thủ/xạ thủ sốc sát thương mạnh khi lao vào tuyến sau",
          pickName: "Suy Nhược",
        });
      }
      if (spell.slug !== "ngat-ngu") {
        list.push({
          vsEnemy: "Cần ngắt nhịp lao vào hoặc nối chuỗi khống chế mở giao tranh",
          pickName: "Ngất Ngư",
        });
      }
      if (spell.slug !== "hoi-mau") {
        list.push({
          vsEnemy: "Địch cấu rỉa mạnh đầu trận, cần hồi phục bảo kê chủ lực đi đường",
          pickName: "Cấp Cứu",
        });
      }
    } else {
      if (spell.slug !== "toc-hanh") {
        list.push({
          vsEnemy: "Địch nhiều làm chậm, cần bám đuổi càn lướt giao tranh kéo dài",
          pickName: "Tốc Hành",
        });
      }
      if (spell.slug !== "boc-pha") {
        list.push({
          vsEnemy: "Kèo đi đường cần kết liễu mục tiêu ít máu nhanh gọn",
          pickName: "Bộc Phá",
        });
      }
    }

    return list.slice(0, 2);
  })();

  const mainCore = enchantments.mainSlots[2]?.name ?? "Lõi cấp 3";
  const subNames = enchantments.subSlots.map((s) => s.name).join(" + ");

  const enchantmentMainReason = `Nhánh chính ${enchantments.mainRealm} (${mainCore}) phát huy tối đa nhịp ${
    isMage
      ? "tung chiêu cấu rỉa và dồn sát thương phép"
      : isMarksman
      ? "bắn thường liên tục và tăng tiến tài nguyên"
      : isAssassin
      ? "combo dồn sát thương và hồi chiêu"
      : "cò quay chống chịu và mở giao tranh"
  } của ${hero.name}.`;

  const enchantmentSubReason = `2 nhánh phụ ${enchantments.subRealm} (${subNames}) bổ trợ ${
    enchantments.subRealm === "Thành Khởi Nguyên"
      ? "khả năng giữ mạng đầu/giữa trận và lăn cầu tuyết vàng"
      : "sát thương giao tranh và khả năng trụ đường"
  }.`;

  const describeArcanaColor = (color: ArcanaColor, groups: ArcanaColorSetup["groups"]) => {
    const first = groups[0]?.arcana?.name ?? `Ngọc ${color}`;
    return `${first}: tập trung chỉ số ${
      isMage
        ? "công phép / xuyên giáp phép / hút máu phép"
        : isMarksman
        ? "tốc đánh / tỷ lệ chí mạng / xuyên giáp"
        : isTankOrSup
        ? "máu tối đa / giáp / tốc chạy"
        : "công vật lý / xuyên giáp / tốc chạy"
    } cho ${hero.name} mà không vượt trần 40% Giảm hồi chiêu.`;
  };

  return {
    summary,
    itemBuildSummary,
    itemSubstitutions,
    spell: {
      reason: spellReason,
      alternatives: spellAlternatives,
    },
    enchantmentMainReason,
    enchantmentSubReason,
    arcanaRedReason: describeArcanaColor("Đỏ", arcana.red.groups),
    arcanaPurpleReason: describeArcanaColor("Tím", arcana.purple.groups),
    arcanaGreenReason: describeArcanaColor("Xanh", arcana.green.groups),
  };
}

export function optimizeLoadout(
  loadout: PlayerLoadout,
  allItems: ItemData[],
  allArcana: ArcanaData[],
  allEnchantments: EnchantmentData[],
  teamAlreadyHasSupport: boolean,
  rng: () => number,
  spellsCatalog: SummonerSpell[] = SUMMONER_SPELLS,
  preferredLane?: RandomLane
): PlayerLoadout {
  const roles = loadout.hero.roles;
  const isMage = roles.includes("Mage");
  const isMarksman = roles.includes("Marksman");
  const isAssassin = roles.includes("Assassin");
  const isTankOrSup = roles.includes("Tank") || roles.includes("Support");

  // 0. Optimal Lane & Spell (respecting locks and optional team-assigned lane)
  const targetLane: RandomLane = loadout.locks.lane
    ? loadout.lane
    : preferredLane ?? pickOptimalLane(loadout.hero);

  const targetSpell: SummonerSpell =
    targetLane === "ĐI RỪNG"
      ? pickOptimalSpell(loadout.hero, "ĐI RỪNG", spellsCatalog)
      : loadout.locks.spell && loadout.spell.slug !== "trung-tri"
      ? loadout.spell
      : pickOptimalSpell(loadout.hero, targetLane, spellsCatalog);

  const workingLoadout: PlayerLoadout = {
    ...loadout,
    lane: targetLane,
    spell: targetSpell,
  };

  // 1. Optimal 30 Tier-3 Arcana (preserving locked colors)
  const tier3 = allArcana.filter((a) => a.tier === 3);
  const pickBestArcana = (color: ArcanaColor): ArcanaData | undefined => {
    const pool = tier3.filter((a) => a.color === color);
    if (pool.length === 0) {
      return color === "Đỏ"
        ? loadout.arcana.red.groups[0]?.arcana
        : color === "Tím"
        ? loadout.arcana.purple.groups[0]?.arcana
        : loadout.arcana.green.groups[0]?.arcana;
    }
    if (isMage) {
      return (
        pool.find((a) => (a.stats.ap ?? 0) > 0 && (a.stats.magicPierce ?? 0) > 0) ??
        pool.find((a) => (a.stats.magicPierce ?? 0) > 0 || (a.stats.ap ?? 0) > 0) ??
        pool[0]
      );
    }
    if (isMarksman) {
      return (
        pool.find((a) => (a.stats.critChancePct ?? 0) > 0 && (a.stats.attackSpeedPct ?? 0) > 0) ??
        pool.find((a) => (a.stats.attackSpeedPct ?? 0) > 0 && (a.stats.moveSpeedPct ?? 0) > 0) ??
        pool.find((a) => (a.stats.ad ?? 0) > 0 && (a.stats.armorPierce ?? 0) > 0) ??
        pool[0]
      );
    }
    if (isTankOrSup) {
      return (
        pool.find((a) => (a.stats.hp ?? 0) > 0 && (a.stats.armor ?? 0) > 0) ??
        pool.find((a) => (a.stats.hp ?? 0) > 0) ??
        pool[0]
      );
    }
    return (
      pool.find((a) => (a.stats.ad ?? 0) > 0 && (a.stats.armorPierce ?? 0) > 0) ??
      pool.find((a) => (a.stats.ad ?? 0) > 0 && (a.stats.moveSpeedPct ?? 0) > 0) ??
      pool[0]
    );
  };

  const bestRed = pickBestArcana("Đỏ");
  const bestPurple = pickBestArcana("Tím");
  const bestGreen = pickBestArcana("Xanh");

  const red: ArcanaColorSetup = loadout.locks.arcanaRed
    ? loadout.arcana.red
    : { color: "Đỏ", groups: bestRed ? [{ arcana: bestRed, count: 10 }] : [] };
  const purple: ArcanaColorSetup = loadout.locks.arcanaPurple
    ? loadout.arcana.purple
    : { color: "Tím", groups: bestPurple ? [{ arcana: bestPurple, count: 10 }] : [] };
  const green: ArcanaColorSetup = loadout.locks.arcanaGreen
    ? loadout.arcana.green
    : { color: "Xanh", groups: bestGreen ? [{ arcana: bestGreen, count: 10 }] : [] };

  const optimizedArcana: ArcanaBuildSetup = {
    mode:
      loadout.locks.arcanaRed ||
      loadout.locks.arcanaPurple ||
      loadout.locks.arcanaGreen
        ? loadout.arcana.mode
        : "single",
    red,
    purple,
    green,
    totalStats: sumArcanaStats(red, purple, green),
  };

  // 2. Optimal Enchantments (Main + Sub, preserving locks)
  const optimizedEnchantments = pickOptimalEnchantments(
    workingLoadout,
    allEnchantments,
    rng
  );

  // 3. Optimal 6 Items (preserving locked slots, respecting lane/spell & CDR<=40% & ASPD<=200%)
  const tunedItems = [...loadout.items];
  const bootPool = getBootPool(allItems);

  if (!loadout.locks.items[0] && bootPool.length > 0) {
    const preferredBoots = isMage
      ? ["giay-phu-thuy", "giay-kien-cuong", "giay-thuat-si"]
      : isMarksman
      ? ["giay-du-muc", "giay-kien-cuong"]
      : isTankOrSup
      ? ["giay-kien-cuong", "giay-ho-ve", "giay-hermes"]
      : ["giay-kien-cuong", "giay-ho-ve"];
    tunedItems[0] =
      pickMetaSlot(preferredBoots, bootPool, new Set()) ?? tunedItems[0];
  }

  const usedSlugs = new Set<string>(
    tunedItems
      .filter((_, idx) => idx === 0 || loadout.locks.items[idx])
      .map((i) => i.slug)
  );

  let hasJungle = tunedItems.some(
    (it, idx) => loadout.locks.items[idx] && isJungleItem(it)
  );
  let hasSupport = tunedItems.some(
    (it, idx) => loadout.locks.items[idx] && isSupportItem(it)
  );

  const metaPriority = isMage
    ? [
        "truong-bung-no",
        "vuong-mien-hecate",
        "truong-hon-mang",
        "mat-na-berith",
        "quyen-truong-rhea",
        "qua-cau-bang-suong",
        "sach-thanh",
        "bang-nhan-skadi",
      ]
    : isMarksman
    ? [
        "thanh-kiem",
        "song-dao-bao-tap",
        "diet-than-cung",
        "cung-ta-ma",
        "nanh-fenrir",
        "vuot-hung-tan",
        "kiem-fafnir",
        "giap-ho-menh",
      ]
    : isAssassin
    ? [
        "thuong-xuyen-pha",
        "phuc-hop-kiem",
        "nanh-fenrir",
        "kiem-muramasa",
        "thuong-khung-kiem",
        "liem-doat-menh",
        "giap-ho-menh",
      ]
    : isTankOrSup
    ? [
        "khien-that-truyen",
        "huan-chuong-troy",
        "giap-gaia",
        "phu-chu-truong-sinh",
        "ao-choang-bang-gia",
        "khien-huyen-thoai",
        "giap-thong-kho",
        "giap-ho-menh",
      ]
    : [
        "thuong-longinus",
        "phuc-hop-kiem",
        "thuong-khung-kiem",
        "nanh-fenrir",
        "huan-chuong-troy",
        "ao-choang-bang-gia",
        "giap-ho-menh",
      ];

  for (let idx = 1; idx < 6; idx++) {
    if (loadout.locks.items[idx]) continue;

    let unlockedRemaining = 0;
    for (let s = idx + 1; s < 6; s++) {
      if (!loadout.locks.items[s]) unlockedRemaining++;
    }

    let forceJungle: boolean | undefined = undefined;
    if (targetLane === "ĐI RỪNG" && !hasJungle && unlockedRemaining === 0) {
      forceJungle = true;
    }

    const eligiblePool = getEligibleMainItems(
      allItems,
      targetSpell,
      targetLane,
      teamAlreadyHasSupport,
      hasSupport,
      hasJungle,
      isMage,
      undefined,
      forceJungle
    );

    let chosen: ItemData | undefined;

    if (targetLane === "ĐI RỪNG" && !hasJungle) {
      const junglePref = isMage
        ? ["guom-loki"]
        : isMarksman
        ? ["cung-bao-to"]
        : isTankOrSup
        ? ["riu-leviathan", "kiem-truy-hon"]
        : ["kiem-truy-hon", "riu-leviathan"];
      chosen = pickMetaSlot(
        junglePref,
        eligiblePool.filter(isJungleItem),
        usedSlugs
      );
      if (chosen) hasJungle = true;
    }

    if (
      !chosen &&
      targetLane === "TRỢ THỦ" &&
      !teamAlreadyHasSupport &&
      !hasSupport
    ) {
      const supPref = [
        "liet-hoa-mo-troi",
        "dai-dia-mo-troi",
        "liet-hoa-than-khien",
        "dai-dia-than-khien",
        "liet-hoa-hoi-huyet",
      ];
      chosen = pickMetaSlot(
        supPref,
        eligiblePool.filter(isSupportItem),
        usedSlugs
      );
      if (chosen) hasSupport = true;
    }

    if (!chosen) {
      chosen = pickMetaSlot(metaPriority, eligiblePool, usedSlugs);
    }

    if (chosen) {
      tunedItems[idx] = chosen;
      usedSlugs.add(chosen.slug);
    }
  }

  // Enforce CDR <= 40%
  const cdrFixed = enforceCdrOnItems(
    tunedItems,
    allItems,
    targetSpell,
    targetLane,
    teamAlreadyHasSupport,
    optimizedArcana.totalStats.cooldownReductionPct,
    rng,
    loadout.locks.items
  );

  // Enforce Attack Speed <= 200% at Lv.15 on unlocked slots
  const baseLv15Aspd =
    loadout.hero.baseStats.attackSpeedPct +
    loadout.hero.baseStats.attackSpeedPerLevelPct * 14 +
    optimizedArcana.totalStats.attackSpeedPct;

  const finalItems = [...cdrFixed];
  const totalAspd = () =>
    baseLv15Aspd +
    finalItems.reduce((s, it) => s + (it.stats.attackSpeedPct ?? 0), 0);

  let guard = 0;
  while (totalAspd() > 200 && guard < 10) {
    guard++;
    const idx = finalItems.findIndex(
      (it, i) =>
        i > 0 &&
        !loadout.locks.items[i] &&
        (it.stats.attackSpeedPct ?? 0) > 0
    );
    if (idx === -1) break;
    const others = finalItems.filter((_, i) => i !== idx);
    const used = new Set(others.map((x) => x.slug));
    const replacements = getEligibleMainItems(
      allItems,
      targetSpell,
      targetLane,
      teamAlreadyHasSupport,
      others.some(isSupportItem),
      others.some(isJungleItem)
    ).filter(
      (cand) =>
        (cand.stats.attackSpeedPct ?? 0) === 0 &&
        (cand.stats.cooldownReductionPct ?? 0) === 0 &&
        !used.has(cand.slug)
    );
    if (replacements.length > 0) {
      finalItems[idx] = pickOne(replacements, rng);
    } else {
      break;
    }
  }

  const stats = computeLoadoutStats(loadout.hero, finalItems, optimizedArcana);
  const optimization = buildOptimizationInsight({
    hero: loadout.hero,
    lane: targetLane,
    spell: targetSpell,
    items: finalItems,
    allItems,
    enchantments: optimizedEnchantments,
    arcana: optimizedArcana,
  });

  return {
    ...workingLoadout,
    items: finalItems,
    enchantments: optimizedEnchantments,
    arcana: optimizedArcana,
    optimization,
    ...stats,
  };
}

export function parsePlayerNames(input: string): string[] {
  const names = input
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return names.length > 0
    ? names
    : ["Người chơi 1", "Người chơi 2", "Người chơi 3", "Người chơi 4", "Người chơi 5"];
}

export function rollAllPlayers(params: {
  playerNamesInput: string;
  teamMode: TeamMode;
  arcanaMode: ArcanaMode;
  heroes: HeroData[];
  items: ItemData[];
  arcana: ArcanaData[];
  enchantments: EnchantmentData[];
  seedCode: string;
  spellsCatalog?: SummonerSpell[];
  rollStyle?: RollStyle;
  explicitTeams?: { blue: string[]; red: string[] };
}): PlayerLoadout[] {
  const {
    playerNamesInput,
    teamMode,
    arcanaMode,
    heroes,
    items,
    arcana,
    enchantments,
    seedCode,
    spellsCatalog,
    rollStyle = "chaos",
    explicitTeams,
  } = params;

  const rng = createRng(seedCode);

  const usedHeroesBlue = new Set<string>();
  const usedHeroesRed = new Set<string>();
  let supportTakenBlue = false;
  let supportTakenRed = false;

  const teamEntries: { name: string; team: TeamSide }[] = [];

  if (
    teamMode === "versus" &&
    explicitTeams &&
    explicitTeams.blue.length + explicitTeams.red.length > 0
  ) {
    explicitTeams.blue.forEach((name) => teamEntries.push({ name, team: "blue" }));
    explicitTeams.red.forEach((name) => teamEntries.push({ name, team: "red" }));
  } else {
    const rawNames = parsePlayerNames(playerNamesInput);
    const capped = teamMode === "team5" ? rawNames.slice(0, 5) : rawNames;
    const orderedNames = teamMode === "versus" ? shuffle(capped, rng) : capped;

    let blueCount = orderedNames.length;
    if (teamMode === "versus") {
      const half = Math.floor(orderedNames.length / 2);
      const isOdd = orderedNames.length % 2 === 1;
      blueCount = isOdd ? (rng() < 0.5 ? half + 1 : half) : half;
    }

    orderedNames.forEach((name, idx) => {
      teamEntries.push({
        name,
        team: teamMode === "team5" || idx < blueCount ? "blue" : "red",
      });
    });
  }

  const blueEntries = teamEntries.filter((e) => e.team === "blue");
  const redEntries = teamEntries.filter((e) => e.team === "red");

  const normalBlueLanes =
    rollStyle === "normal" || rollStyle === "optimal"
      ? assignTeamNormalLanes(blueEntries.length, rng)
      : [];
  const normalRedLanes =
    rollStyle === "normal" || rollStyle === "optimal"
      ? assignTeamNormalLanes(redEntries.length, rng)
      : [];

  let blueCursor = 0;
  let redCursor = 0;

  return teamEntries.map(({ name, team }, idx) => {
    const usedSet = team === "blue" ? usedHeroesBlue : usedHeroesRed;
    const hasSupport = team === "blue" ? supportTakenBlue : supportTakenRed;
    const assignedLane =
      rollStyle === "normal" || rollStyle === "optimal"
        ? team === "blue"
          ? normalBlueLanes[blueCursor++]
          : normalRedLanes[redCursor++]
        : undefined;

    const loadout = buildSingleLoadout({
      id: `p-${idx}-${team}-${name.toLowerCase().replace(/\s+/g, "-")}`,
      playerName: name,
      team,
      heroes,
      items,
      arcana,
      enchantments,
      arcanaMode,
      usedHeroSlugsInTeam: usedSet,
      teamAlreadyHasSupport: hasSupport,
      rng,
      spellsCatalog,
      rollStyle,
      assignedLane,
    });

    if (hasSupportItemInBuild(loadout.items)) {
      if (team === "blue") supportTakenBlue = true;
      else supportTakenRed = true;
    }

    return loadout;
  });
}
