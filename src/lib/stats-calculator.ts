import type { ArcanaData, HeroData, ItemData, StatMap } from "@/types/aov";

export interface CalculatedHeroStats {
  hp: number;
  mana: number;
  ad: number;
  ap: number;
  armor: number;
  magicDef: number;
  attackSpeedPct: number;
  rawAttackSpeedPct: number;
  critChancePct: number;
  cooldownReductionPct: number;
  rawCooldownReductionPct: number;
  moveSpeed: number;
  armorPierce: number;
  magicPierce: number;
  lifeStealPct: number;
  magicLifeStealPct: number;
  hpRegen5s: number;
  manaRegen5s: number;
  totalGoldCost: number;
}

export interface ArcanaSelection {
  arcana: ArcanaData;
  count: number;
}

const STAT_LABELS: Record<keyof StatMap, string> = {
  hp: "Máu tối đa",
  mana: "Năng lượng",
  ad: "Công vật lý",
  ap: "Công phép",
  armor: "Giáp",
  magicDef: "Giáp phép",
  attackSpeedPct: "Tốc đánh",
  critChancePct: "Tỷ lệ chí mạng",
  critDamagePct: "ST chí mạng",
  cooldownReductionPct: "Giảm hồi chiêu",
  moveSpeed: "Tốc chạy",
  moveSpeedPct: "Tốc chạy %",
  armorPierce: "Xuyên giáp",
  armorPiercePct: "Xuyên giáp %",
  magicPierce: "Xuyên giáp phép",
  magicPiercePct: "Xuyên giáp phép %",
  lifeStealPct: "Hút máu",
  magicLifeStealPct: "Hút máu phép",
  hpRegen5s: "Hồi máu / 5s",
  manaRegen5s: "Hồi mana / 5s",
};

/**
 * Formats a StatMap into human-readable Vietnamese stat lines.
 */
export function formatStatLines(stats: StatMap): string[] {
  return (Object.entries(stats) as [keyof StatMap, number | undefined][])
    .filter(([, val]) => typeof val === "number" && val !== 0)
    .map(([key, val]) => {
      const label = STAT_LABELS[key] ?? key;
      const isPercent = key.endsWith("Pct");
      return `+${val}${isPercent ? "%" : ""} ${label}`;
    });
}

/**
 * Computes effective stats for a hero at a given level (1..15) with selected items and arcana.
 * Applies standard Arena of Valor caps (40% CDR, 100% Crit Chance, 200% Attack Speed).
 */
export function calculateHeroStats(
  hero: HeroData,
  level: number,
  selectedItems: ItemData[],
  arcanaSelections: ArcanaSelection[]
): CalculatedHeroStats {
  const clampedLevel = Math.max(1, Math.min(15, level));
  const lvlScale = clampedLevel - 1;
  const base = hero.baseStats;

  const bonus: Required<StatMap> = {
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

  let totalGoldCost = 0;

  for (const item of selectedItems) {
    totalGoldCost += item.price;
    for (const [k, v] of Object.entries(item.stats) as [keyof StatMap, number][]) {
      if (typeof v === "number") bonus[k] += v;
    }
  }

  for (const { arcana, count } of arcanaSelections) {
    if (count <= 0) continue;
    for (const [k, v] of Object.entries(arcana.stats) as [keyof StatMap, number][]) {
      if (typeof v === "number") bonus[k] += v * count;
    }
  }

  // Apply Vương Miện Hecate (+35% total AP) when present
  const hasHecate = selectedItems.some((i) => i.slug === "vuong-mien-hecate");
  const effectiveAp = hasHecate ? Math.round(bonus.ap * 1.35) : Math.round(bonus.ap);

  const flatMoveSpeed = base.moveSpeed + bonus.moveSpeed;
  const effectiveMoveSpeed = Math.round(flatMoveSpeed * (1 + bonus.moveSpeedPct / 100));

  const rawAttackSpeedPct = Number(
    (
      base.attackSpeedPct +
      base.attackSpeedPerLevelPct * lvlScale +
      bonus.attackSpeedPct
    ).toFixed(1)
  );
  const rawCooldownReductionPct = Number(bonus.cooldownReductionPct.toFixed(1));

  return {
    hp: Math.round(base.hp + base.hpPerLevel * lvlScale + bonus.hp),
    mana: Math.round(base.mana + base.manaPerLevel * lvlScale + bonus.mana),
    ad: Math.round(base.ad + base.adPerLevel * lvlScale + bonus.ad),
    ap: effectiveAp,
    armor: Math.round(base.armor + base.armorPerLevel * lvlScale + bonus.armor),
    magicDef: Math.round(base.magicDef + base.magicDefPerLevel * lvlScale + bonus.magicDef),
    attackSpeedPct: Math.min(200, rawAttackSpeedPct),
    rawAttackSpeedPct,
    critChancePct: Math.min(100, Number(bonus.critChancePct.toFixed(1))),
    cooldownReductionPct: Math.min(40, rawCooldownReductionPct),
    rawCooldownReductionPct,
    moveSpeed: effectiveMoveSpeed,
    armorPierce: Math.round(bonus.armorPierce),
    magicPierce: Math.round(bonus.magicPierce),
    lifeStealPct: Number(bonus.lifeStealPct.toFixed(1)),
    magicLifeStealPct: Number(bonus.magicLifeStealPct.toFixed(1)),
    hpRegen5s: Number(bonus.hpRegen5s.toFixed(1)),
    manaRegen5s: Number(bonus.manaRegen5s.toFixed(1)),
    totalGoldCost,
  };
}
