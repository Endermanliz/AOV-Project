import { Prisma, PrismaClient } from "@prisma/client";
import {
  SEED_ARCANA,
  SEED_ENCHANTMENTS,
  SEED_HEROES,
  SEED_ITEMS,
  SEED_PATCH_DRAFTS,
  SEED_PATCHES,
} from "../src/data/seed-data";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Liên Quân Hub PostgreSQL database...");

  for (const patch of SEED_PATCHES) {
    await prisma.patch.upsert({
      where: { version: patch.version },
      update: {
        title: patch.title,
        notesUrl: patch.notesUrl,
        releasedAt: new Date(patch.releasedAt),
      },
      create: {
        version: patch.version,
        title: patch.title,
        notesUrl: patch.notesUrl,
        releasedAt: new Date(patch.releasedAt),
      },
    });
  }

  const patchMap = new Map(
    (await prisma.patch.findMany()).map((p) => [p.version, p.id])
  );

  for (const hero of SEED_HEROES) {
    const dbHero = await prisma.hero.upsert({
      where: { slug: hero.slug },
      update: {
        name: hero.name,
        title: hero.title,
        roles: hero.roles,
        lanes: hero.lanes,
        difficulty: hero.difficulty,
        winRatePct: hero.winRatePct,
        pickRatePct: hero.pickRatePct,
        banRatePct: hero.banRatePct,
        tier: hero.tier,
        imageUrl: hero.imageUrl ?? null,
        baseStats: hero.baseStats as Prisma.InputJsonValue,
      },
      create: {
        slug: hero.slug,
        name: hero.name,
        title: hero.title,
        roles: hero.roles,
        lanes: hero.lanes,
        difficulty: hero.difficulty,
        winRatePct: hero.winRatePct,
        pickRatePct: hero.pickRatePct,
        banRatePct: hero.banRatePct,
        tier: hero.tier,
        imageUrl: hero.imageUrl ?? null,
        baseStats: hero.baseStats as Prisma.InputJsonValue,
      },
    });

    for (const skill of hero.skills) {
      await prisma.heroSkill.upsert({
        where: { heroId_slot: { heroId: dbHero.id, slot: skill.slot } },
        update: {
          name: skill.name,
          cooldown: skill.cooldown,
          manaCost: skill.manaCost,
          description: skill.description,
          tags: skill.tags,
          imageUrl: skill.imageUrl ?? null,
        },
        create: {
          heroId: dbHero.id,
          slot: skill.slot,
          name: skill.name,
          cooldown: skill.cooldown,
          manaCost: skill.manaCost,
          description: skill.description,
          tags: skill.tags,
          imageUrl: skill.imageUrl ?? null,
        },
      });
    }

    const existingLogs = await prisma.balanceLog.count({
      where: { heroId: dbHero.id },
    });
    if (existingLogs === 0) {
      for (const log of hero.balanceLogs) {
        const patchId = patchMap.get(log.patchVersion);
        if (!patchId) continue;
        await prisma.balanceLog.create({
          data: {
            patchId,
            heroId: dbHero.id,
            changeType: log.changeType,
            target: log.target,
            summary: log.summary,
            oldValue: log.oldValue,
            newValue: log.newValue,
          },
        });
      }
    }
  }

  for (const item of SEED_ITEMS) {
    await prisma.item.upsert({
      where: { slug: item.slug },
      update: {
        name: item.name,
        category: item.category,
        tier: item.tier,
        price: item.price,
        imageUrl: item.imageUrl ?? null,
        stats: item.stats,
        passives: item.passives,
        buildsFrom: item.buildsFrom,
      },
      create: {
        slug: item.slug,
        name: item.name,
        category: item.category,
        tier: item.tier,
        price: item.price,
        imageUrl: item.imageUrl ?? null,
        stats: item.stats,
        passives: item.passives,
        buildsFrom: item.buildsFrom,
      },
    });
  }

  for (const arcana of SEED_ARCANA) {
    await prisma.arcana.upsert({
      where: { slug: arcana.slug },
      update: {
        name: arcana.name,
        color: arcana.color,
        tier: arcana.tier,
        imageUrl: arcana.imageUrl ?? null,
        stats: arcana.stats,
        description: arcana.description,
      },
      create: {
        slug: arcana.slug,
        name: arcana.name,
        color: arcana.color,
        tier: arcana.tier,
        imageUrl: arcana.imageUrl ?? null,
        stats: arcana.stats,
        description: arcana.description,
      },
    });
  }

  for (const ench of SEED_ENCHANTMENTS) {
    await prisma.enchantment.upsert({
      where: { slug: ench.slug },
      update: {
        name: ench.name,
        realm: ench.realm,
        slotLevel: ench.slotLevel,
        isMain: ench.isMain,
        cooldown: ench.cooldown,
        effect: ench.effect,
        imageUrl: ench.imageUrl ?? null,
      },
      create: {
        slug: ench.slug,
        name: ench.name,
        realm: ench.realm,
        slotLevel: ench.slotLevel,
        isMain: ench.isMain,
        cooldown: ench.cooldown,
        effect: ench.effect,
        imageUrl: ench.imageUrl ?? null,
      },
    });
  }

  for (const draft of SEED_PATCH_DRAFTS) {
    await prisma.patchDraft.upsert({
      where: { sourceUrl: draft.sourceUrl },
      update: {},
      create: {
        patchVersion: draft.patchVersion,
        sourceTitle: draft.sourceTitle,
        sourceUrl: draft.sourceUrl,
        status: draft.status,
        changes: draft.changes as unknown as object[],
      },
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
