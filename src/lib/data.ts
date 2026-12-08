import { prisma } from "@/lib/prisma";
import { resolveEnchantmentDetails } from "@/lib/enchantment-details";
import {
  SEED_ARCANA,
  SEED_ENCHANTMENTS,
  SEED_HEROES,
  SEED_ITEMS,
  SEED_PATCH_DRAFTS,
  SEED_PATCHES,
} from "@/data/seed-data";
import type {
  ArcanaColor,
  ArcanaData,
  EnchantmentData,
  EnchantmentRealm,
  HeroBaseStats,
  HeroData,
  HeroRole,
  HeroSkillData,
  ItemCategory,
  ItemData,
  Lane,
  PatchData,
  PatchDraftChange,
  PatchDraftData,
  StatMap,
} from "@/types/aov";

function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
}

/**
 * Runs a Prisma query when DATABASE_URL is configured and reachable,
 * otherwise falls back to the built-in seed dataset for zero-config local preview.
 */
async function withDbFallback<T>(
  queryFn: () => Promise<T>,
  fallbackValue: T
): Promise<{ data: T; mode: "postgresql" | "preview" }> {
  if (!isDatabaseConfigured()) {
    return { data: fallbackValue, mode: "preview" };
  }
  try {
    const data = await queryFn();
    return { data, mode: "postgresql" };
  } catch {
    return { data: fallbackValue, mode: "preview" };
  }
}

export async function getDataSourceMode(): Promise<"postgresql" | "preview"> {
  if (!isDatabaseConfigured()) return "preview";
  try {
    await prisma.$queryRaw`SELECT 1`;
    return "postgresql";
  } catch {
    return "preview";
  }
}

export async function getLatestPatch(): Promise<PatchData> {
  const { data } = await withDbFallback(async () => {
    const patch = await prisma.patch.findFirst({
      orderBy: { releasedAt: "desc" },
    });
    if (!patch) return SEED_PATCHES[0];
    return {
      id: patch.id,
      version: patch.version,
      title: patch.title,
      releasedAt: patch.releasedAt.toISOString(),
      notesUrl: patch.notesUrl ?? "",
    };
  }, SEED_PATCHES[0]);
  return data;
}

export async function getHeroes(): Promise<HeroData[]> {
  const { data } = await withDbFallback(async () => {
    const rows = await prisma.hero.findMany({
      include: {
        skills: true,
        balanceLogs: { include: { patch: true }, orderBy: { createdAt: "desc" } },
      },
      orderBy: { name: "asc" },
    });
    if (rows.length === 0) return SEED_HEROES;
    return rows.map((h) => ({
      id: h.id,
      slug: h.slug,
      name: h.name,
      title: h.title,
      roles: h.roles as HeroRole[],
      lanes: h.lanes as Lane[],
      difficulty: h.difficulty,
      winRatePct: h.winRatePct,
      pickRatePct: h.pickRatePct,
      banRatePct: h.banRatePct,
      tier: h.tier as HeroData["tier"],
      imageUrl: h.imageUrl ?? undefined,
      baseStats: h.baseStats as unknown as HeroBaseStats,
      skills: h.skills.map((s) => ({
        slot: s.slot as HeroSkillData["slot"],
        name: s.name,
        cooldown: s.cooldown,
        manaCost: s.manaCost,
        description: s.description,
        tags: s.tags,
        imageUrl: s.imageUrl ?? undefined,
      })),
      balanceLogs: h.balanceLogs.map((b) => ({
        id: b.id,
        patchVersion: b.patch.version,
        changeType: b.changeType as "buff" | "nerf" | "adjust",
        target: b.target,
        summary: b.summary,
        oldValue: b.oldValue,
        newValue: b.newValue,
        createdAt: b.createdAt.toISOString(),
      })),
    }));
  }, SEED_HEROES);
  return data;
}

export async function getHeroBySlug(slug: string): Promise<HeroData | null> {
  const heroes = await getHeroes();
  return heroes.find((h) => h.slug === slug) ?? null;
}

export async function getItems(): Promise<ItemData[]> {
  const { data } = await withDbFallback(async () => {
    const rows = await prisma.item.findMany({ orderBy: { price: "desc" } });
    if (rows.length === 0) return SEED_ITEMS;
    return rows.map((i) => ({
      id: i.id,
      slug: i.slug,
      name: i.name,
      category: i.category as ItemCategory,
      tier: i.tier as 1 | 2 | 3,
      price: i.price,
      imageUrl: i.imageUrl ?? undefined,
      stats: i.stats as unknown as StatMap,
      passives: i.passives,
      buildsFrom: i.buildsFrom,
    }));
  }, SEED_ITEMS);
  return data;
}

export async function getArcana(): Promise<ArcanaData[]> {
  const { data } = await withDbFallback(async () => {
    const rows = await prisma.arcana.findMany({ orderBy: { color: "asc" } });
    if (rows.length === 0) return SEED_ARCANA;
    return rows.map((a) => ({
      id: a.id,
      slug: a.slug,
      name: a.name,
      color: a.color as ArcanaColor,
      tier: a.tier as 1 | 2 | 3,
      imageUrl: a.imageUrl ?? undefined,
      stats: a.stats as unknown as StatMap,
      description: a.description,
    }));
  }, SEED_ARCANA);
  return data;
}

export async function getEnchantments(): Promise<EnchantmentData[]> {
  const enrich = (list: EnchantmentData[]): EnchantmentData[] =>
    list.map((e) => {
      const resolved = resolveEnchantmentDetails(e.name, e.effect, e.cooldown);
      return { ...e, effect: resolved.effect, cooldown: resolved.cooldown };
    });

  const { data } = await withDbFallback(async () => {
    const rows = await prisma.enchantment.findMany({
      orderBy: [{ realm: "asc" }, { slotLevel: "asc" }],
    });
    if (rows.length === 0) return SEED_ENCHANTMENTS;
    return rows.map((e) => ({
      id: e.id,
      slug: e.slug,
      name: e.name,
      realm: e.realm as EnchantmentRealm,
      slotLevel: e.slotLevel as 1 | 2 | 3,
      isMain: e.isMain,
      cooldown: e.cooldown,
      effect: e.effect,
      imageUrl: e.imageUrl ?? undefined,
    }));
  }, SEED_ENCHANTMENTS);
  return enrich(data);
}

export async function getPatchDrafts(): Promise<PatchDraftData[]> {
  const { data } = await withDbFallback(async () => {
    const rows = await prisma.patchDraft.findMany({
      orderBy: { createdAt: "desc" },
    });
    if (rows.length === 0) return SEED_PATCH_DRAFTS;
    return rows.map((d) => ({
      id: d.id,
      patchVersion: d.patchVersion,
      sourceTitle: d.sourceTitle,
      sourceUrl: d.sourceUrl,
      status: d.status as PatchDraftData["status"],
      changes: d.changes as unknown as PatchDraftChange[],
      createdAt: d.createdAt.toISOString(),
    }));
  }, SEED_PATCH_DRAFTS);
  return data;
}
