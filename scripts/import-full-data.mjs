/**
 * Full Dataset Importer for Liên Quân Meta Hub
 *
 * Fetches full heroes (~129), items (~112), arcana/runes (~88), and enchantments/badges (4 realms)
 * from the open-source MLuc24/lien-quan-data repository (jsDelivr CDN with GitHub Raw fallback),
 * normalizes Vietnamese stats for the Build Simulator, and writes src/data/imported-data.json.
 *
 * Usage:
 *   npm run data:import
 */

import fs from "node:fs";
import path from "node:path";

const CDN_BASES = [
  "https://cdn.jsdelivr.net/gh/MLuc24/lien-quan-data@main/data",
  "https://raw.githubusercontent.com/MLuc24/lien-quan-data/main/data",
];

const OUT_PATH = path.resolve(process.cwd(), "src/data/imported-data.json");

function slugify(str) {
  return String(str || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function extractImageUrl(obj) {
  if (!obj || typeof obj !== "object") return undefined;
  const candidate =
    obj.icon ||
    obj.image ||
    obj.thumb ||
    obj.img ||
    obj.avatar ||
    obj.iconUrl ||
    obj.imageUrl ||
    obj.src;
  if (typeof candidate !== "string") return undefined;
  const trimmed = candidate.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith("//")) return `https:${trimmed}`;
  if (trimmed.startsWith("/")) return `https://lienquan.garena.vn${trimmed}`;
  return trimmed;
}

async function fetchJsonWithFallback(filename) {
  let lastErr;
  for (const base of CDN_BASES) {
    const url = `${base}/${filename}`;
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "AOV-Meta-Hub-Importer/1.0" },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`);
      return await res.json();
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr;
}

function unwrapArray(raw, preferredKeys = []) {
  if (Array.isArray(raw)) return raw;
  if (!raw || typeof raw !== "object") return [];
  for (const key of [...preferredKeys, "data", "items", "list", "results"]) {
    if (Array.isArray(raw[key])) return raw[key];
  }
  const values = Object.values(raw);
  if (values.length > 0 && typeof values[0] === "object") return values;
  return [];
}

function toNumber(val, fallback = 0) {
  if (typeof val === "number" && Number.isFinite(val)) return val;
  const match = String(val ?? "").replace(/,/g, "").match(/-?\d+(\.\d+)?/);
  return match ? Number(match[0]) : fallback;
}

function mapRoles(rawRoles) {
  const list = Array.isArray(rawRoles)
    ? rawRoles
    : typeof rawRoles === "string"
    ? rawRoles.split(/[,/]/).map((s) => s.trim())
    : [];

  const map = new Map([
    ["đấu sĩ", "Warrior"],
    ["dau si", "Warrior"],
    ["warrior", "Warrior"],
    ["sát thủ", "Assassin"],
    ["sat thu", "Assassin"],
    ["assassin", "Assassin"],
    ["pháp sư", "Mage"],
    ["phap su", "Mage"],
    ["mage", "Mage"],
    ["xạ thủ", "Marksman"],
    ["xa thu", "Marksman"],
    ["marksman", "Marksman"],
    ["archer", "Marksman"],
    ["đỡ đòn", "Tank"],
    ["do don", "Tank"],
    ["tank", "Tank"],
    ["trợ thủ", "Support"],
    ["tro thu", "Support"],
    ["support", "Support"],
  ]);

  const mapped = list
    .map((r) => map.get(String(r).toLowerCase().trim()))
    .filter(Boolean);

  return mapped.length > 0 ? Array.from(new Set(mapped)) : ["Warrior"];
}

function mapLanes(rawLane) {
  const text = Array.isArray(rawLane)
    ? rawLane.join(" ").toLowerCase()
    : String(rawLane || "").toLowerCase();

  const lanes = [];
  if (text.includes("tà thần") || text.includes("caesar") || text.includes("slayer") || text.includes("top")) {
    lanes.push("Dark Slayer");
  }
  if (text.includes("rừng") || text.includes("jungle")) {
    lanes.push("Jungle");
  }
  if (text.includes("giữa") || text.includes("mid")) {
    lanes.push("Mid");
  }
  if (text.includes("rồng") || text.includes("dragon") || text.includes("bot")) {
    lanes.push("Abyssal Dragon");
  }
  if (text.includes("trợ thủ") || text.includes("support") || text.includes("roam")) {
    lanes.push("Support");
  }
  return lanes.length > 0 ? lanes : ["Dark Slayer"];
}

function parseStatLinesToMap(rawStats) {
  const stats = {};
  const lines = [];

  if (Array.isArray(rawStats)) {
    for (const entry of rawStats) {
      if (typeof entry === "string") {
        lines.push(entry);
      } else if (entry && typeof entry === "object") {
        const label = entry.label || entry.name || entry.stat || entry.key || "";
        const val = entry.value ?? entry.amount ?? "";
        lines.push(`${val} ${label}`);
      }
    }
  } else if (rawStats && typeof rawStats === "object") {
    for (const [k, v] of Object.entries(rawStats)) {
      lines.push(`${v} ${k}`);
    }
  } else if (typeof rawStats === "string") {
    lines.push(...rawStats.split(/\n|;|,/));
  }

  for (const rawLine of lines) {
    const line = String(rawLine).toLowerCase().trim();
    if (!line) continue;
    // Strip "/5s" so numbers like "Hồi máu/5s +4.5" or "Hồi năng lượng/5s +20" don't match "5"
    const num = toNumber(line.replace(/\/\s*5\s*s/gi, " "), 0);
    if (!num) continue;

    if (line.includes("xuyên giáp phép") || line.includes("magicpierce")) {
      if (line.includes("%")) stats.magicPiercePct = (stats.magicPiercePct || 0) + num;
      else stats.magicPierce = (stats.magicPierce || 0) + num;
    } else if (line.includes("xuyên giáp") || line.includes("armorpierce") || line.includes("pierce")) {
      if (line.includes("%")) stats.armorPiercePct = (stats.armorPiercePct || 0) + num;
      else stats.armorPierce = (stats.armorPierce || 0) + num;
    } else if (line.includes("hút máu phép") || line.includes("magiclifesteal")) {
      stats.magicLifeStealPct = (stats.magicLifeStealPct || 0) + num;
    } else if (line.includes("hút máu") || line.includes("lifesteal")) {
      stats.lifeStealPct = (stats.lifeStealPct || 0) + num;
    } else if (line.includes("giảm hồi chiêu") || line.includes("hồi chiêu") || line.includes("cdr") || line.includes("cooldown")) {
      stats.cooldownReductionPct = (stats.cooldownReductionPct || 0) + num;
    } else if (line.includes("tốc đánh") || line.includes("attackspeed")) {
      stats.attackSpeedPct = (stats.attackSpeedPct || 0) + num;
    } else if (line.includes("st chí mạng") || line.includes("sát thương chí mạng") || line.includes("critdamage")) {
      stats.critDamagePct = (stats.critDamagePct || 0) + num;
    } else if (line.includes("chí mạng") || line.includes("crit")) {
      stats.critChancePct = (stats.critChancePct || 0) + num;
    } else if (line.includes("tốc chạy") || line.includes("movespeed") || line.includes("speed")) {
      if (line.includes("%")) stats.moveSpeedPct = (stats.moveSpeedPct || 0) + num;
      else stats.moveSpeed = (stats.moveSpeed || 0) + num;
    } else if (line.includes("giáp phép") || line.includes("magicdef") || line.includes("kháng phép")) {
      stats.magicDef = (stats.magicDef || 0) + num;
    } else if (line.includes("giáp") || line.includes("armor")) {
      stats.armor = (stats.armor || 0) + num;
    } else if (line.includes("công phép") || line.includes("ap") || line.includes("magic")) {
      stats.ap = (stats.ap || 0) + num;
    } else if (line.includes("công vật lý") || line.includes("công") || line.includes("ad") || line.includes("attack")) {
      stats.ad = (stats.ad || 0) + num;
    } else if (
      line.includes("hồi năng lượng") ||
      line.includes("hồi mana") ||
      line.includes("manaregen")
    ) {
      stats.manaRegen5s = (stats.manaRegen5s || 0) + num;
    } else if (line.includes("hồi máu") || line.includes("hpregen") || line.includes("regen")) {
      stats.hpRegen5s = (stats.hpRegen5s || 0) + num;
    } else if (line.includes("năng lượng") || line.includes("mana")) {
      stats.mana = (stats.mana || 0) + num;
    } else if (line.includes("máu") || line.includes("hp")) {
      stats.hp = (stats.hp || 0) + num;
    }
  }

  return stats;
}

function normalizeHeroBaseStats(rawHero) {
  const statsArr = Array.isArray(rawHero.stats) ? rawHero.stats : [];
  const lookup = new Map();
  for (const s of statsArr) {
    if (!s || typeof s !== "object") continue;
    const key = String(s.id || s.label || "").toLowerCase();
    lookup.set(key, toNumber(s.value, 0));
  }

  const parsed = parseStatLinesToMap(rawHero.stats);

  const hp = lookup.get("maxhp") || parsed.hp || 3200;
  const mana = lookup.get("mana") || lookup.get("mp") || parsed.mana || 450;
  const ad = lookup.get("atk") || lookup.get("ad") || parsed.ad || 165;
  const armor = lookup.get("def") || lookup.get("armor") || parsed.armor || 125;
  const magicDef = lookup.get("mdef") || lookup.get("magicdef") || parsed.magicDef || 80;
  const moveSpeed = lookup.get("movespeed") || parsed.moveSpeed || 370;

  return {
    hp,
    hpPerLevel: Math.round(hp * 0.07),
    mana,
    manaPerLevel: mana > 0 ? Math.round(mana * 0.06) : 0,
    ad,
    adPerLevel: Math.max(8, Math.round(ad * 0.065)),
    armor,
    armorPerLevel: Math.max(12, Math.round(armor * 0.12)),
    magicDef,
    magicDefPerLevel: 10,
    attackSpeedPct: parsed.attackSpeedPct || 0,
    attackSpeedPerLevelPct: 2,
    moveSpeed,
  };
}

function normalizeHeroSkillSlot(rawSlot, index) {
  const s = String(rawSlot || "").toLowerCase();
  if (s.includes("passive") || s.includes("nội tại") || index === 0) return "passive";
  if (s.includes("1") || s === "q") return "skill_1";
  if (s.includes("2") || s === "w") return "skill_2";
  if (s.includes("3") || s.includes("ult") || s.includes("cuối") || index >= 3) return "ultimate";
  return index === 1 ? "skill_1" : index === 2 ? "skill_2" : "ultimate";
}

function normalizeHeroes(rawJson) {
  const list = unwrapArray(rawJson, ["heroes"]);
  return list.map((h, idx) => {
    const name = h.name || `Tướng ${idx + 1}`;
    const slug = h.slug || slugify(name);
    const roles = mapRoles(h.classes || h.roles || h.role);
    const lanes = mapLanes(h.lane || h.lanes);
    const thumb =
      h.avatar ||
      h.thumb ||
      h.icon ||
      h.image ||
      h.skins?.[0]?.thumb ||
      h.skins?.[0]?.image ||
      undefined;

    const skillsRaw = Array.isArray(h.skills) ? h.skills : [];
    const usedSlots = new Set();
    const skills = skillsRaw.slice(0, 4).map((sk, sIdx) => {
      let slot = normalizeHeroSkillSlot(sk.slot || sk.slotLabel, sIdx);
      if (usedSlots.has(slot)) {
        slot = ["passive", "skill_1", "skill_2", "ultimate"].find((x) => !usedSlots.has(x)) || "ultimate";
      }
      usedSlots.add(slot);

      return {
        slot,
        name: sk.name || `Kỹ năng ${sIdx + 1}`,
        cooldown: String(sk.cooldown ?? sk.cd ?? "0s"),
        manaCost: String(sk.manaCost ?? sk.mana ?? "0"),
        description: String(sk.description || sk.desc || "").trim(),
        tags: Array.isArray(sk.effects)
          ? sk.effects.map(String)
          : Array.isArray(sk.tags)
          ? sk.tags.map(String)
          : [],
        imageUrl: extractImageUrl(sk),
      };
    });

    const rawLogs = Array.isArray(h.balanceHistory)
      ? h.balanceHistory
      : Array.isArray(h.balanceLogs)
      ? h.balanceLogs
      : [];

    const balanceLogs = rawLogs
      .slice(0, 10)
      .map((log, lIdx) => {
        if (typeof log === "string") {
          return {
            id: `bal-${slug}-${lIdx}`,
            patchVersion: "Patch Note",
            changeType: "adjust",
            target: "Tổng quan",
            summary: log.trim(),
            oldValue: "-",
            newValue: "-",
            createdAt: new Date().toISOString(),
          };
        }
        const summary = String(
          log.summary ||
            log.description ||
            log.desc ||
            log.note ||
            log.detail ||
            log.text ||
            (Array.isArray(log.changes) ? log.changes.join(" • ") : log.changes) ||
            ""
        ).trim();
        return {
          id: `bal-${slug}-${lIdx}`,
          patchVersion: String(log.patch || log.version || log.date || log.title || "Patch Note"),
          changeType: ["buff", "nerf", "adjust"].includes(String(log.type || "").toLowerCase())
            ? String(log.type).toLowerCase()
            : "adjust",
          target: String(log.target || log.skill || "Tổng quan"),
          summary,
          oldValue: String(log.old || log.oldValue || "-"),
          newValue: String(log.new || log.newValue || "-"),
          createdAt: new Date().toISOString(),
        };
      })
      .filter((l) => l.summary.length > 0);

    return {
      id: `hero-${slug}`,
      slug,
      name,
      title: String(h.title || h.subtitle || ""),
      roles,
      lanes,
      difficulty: toNumber(h.difficulty, 5),
      winRatePct: toNumber(h.winRate, 50.0),
      pickRatePct: toNumber(h.pickRate, 5.0),
      banRatePct: toNumber(h.banRate, 2.0),
      tier: ["S+", "S", "A", "B", "C"].includes(h.tier) ? h.tier : "A",
      imageUrl: thumb,
      baseStats: normalizeHeroBaseStats(h),
      skills,
      balanceLogs,
    };
  });
}

function mapItemCategory(rawCat) {
  const c = String(rawCat || "").toLowerCase();
  if (c.includes("phép") || c.includes("magic")) return "Phép";
  if (c.includes("thủ") || c.includes("def") || c.includes("armor")) return "Thủ";
  if (c.includes("chạy") || c.includes("giày") || c.includes("move") || c.includes("boot")) return "Tốc chạy";
  if (c.includes("rừng") || c.includes("jungle")) return "Đi rừng";
  if (c.includes("trợ thủ") || c.includes("support")) return "Trợ thủ";
  return "Công";
}

function normalizeItems(rawJson) {
  const list = unwrapArray(rawJson, ["items"]);
  return list.map((item, idx) => {
    const name = item.name || `Trang bị ${idx + 1}`;
    const slug = item.slug || slugify(name);
    const price = toNumber(item.price ?? item.cost ?? item.gold, 0);
    const tierRaw = toNumber(item.tier ?? item.level, 0);
    const tier = tierRaw >= 1 && tierRaw <= 3 ? tierRaw : price >= 1600 ? 3 : price >= 650 ? 2 : 1;

    const passivesRaw = item.passives || item.effects || item.description || [];
    const passives = Array.isArray(passivesRaw)
      ? passivesRaw.map((p) => (typeof p === "string" ? p : p.description || p.name || JSON.stringify(p))).filter(Boolean)
      : typeof passivesRaw === "string" && passivesRaw.trim()
      ? [passivesRaw.trim()]
      : [];

    const buildsFrom = Array.isArray(item.buildsFrom || item.recipe || item.children)
      ? (item.buildsFrom || item.recipe || item.children).map((x) => (typeof x === "string" ? x : x.name || "")).filter(Boolean)
      : [];

    return {
      id: `item-${slug}`,
      slug,
      name,
      category: mapItemCategory(item.category || item.type || item.group),
      tier,
      price,
      imageUrl: extractImageUrl(item),
      stats: parseStatLinesToMap(item.stats || item.attributes || item.effects),
      passives,
      buildsFrom,
    };
  });
}

function detectArcanaColor(raw) {
  const text = `${raw.color || ""} ${raw.type || ""} ${raw.name || ""}`.toLowerCase();
  if (text.includes("tím") || text.includes("purple")) return "Tím";
  if (text.includes("xanh") || text.includes("green")) return "Xanh";
  return "Đỏ";
}

function detectArcanaTier(raw) {
  const direct = toNumber(raw.tier ?? raw.level, 0);
  if (direct >= 1 && direct <= 3) return direct;
  const name = String(raw.name || "");
  if (name.includes("III") || name.includes("3")) return 3;
  if (name.includes("II") || name.includes("2")) return 2;
  return 1;
}

function normalizeArcana(rawJson) {
  const list = unwrapArray(rawJson, ["runes", "arcana"]);
  return list.map((r, idx) => {
    const name = r.name || `Ngọc ${idx + 1}`;
    const slug = r.slug || slugify(name);
    const rawEffects = r.effects || r.stats || r.attributes || r.description || [];
    const description = Array.isArray(rawEffects)
      ? rawEffects.join(" • ")
      : String(r.description || rawEffects || "");

    return {
      id: `arcana-${slug}`,
      slug,
      name,
      color: detectArcanaColor(r),
      tier: detectArcanaTier(r),
      imageUrl: extractImageUrl(r),
      stats: parseStatLinesToMap(rawEffects),
      description,
    };
  });
}

function mapRealmName(rawName) {
  const t = String(rawName || "").toLowerCase();
  if (t.includes("quang minh") || t.includes("veda")) return "Tháp Quang Minh";
  if (t.includes("hỗn mang") || t.includes("lokheim")) return "Vực Hỗn Mang";
  if (t.includes("khởi nguyên") || t.includes("human")) return "Thành Khởi Nguyên";
  if (t.includes("nguyên sinh") || t.includes("afata") || t.includes("rừng")) return "Rừng Nguyên Sinh";
  return "Tháp Quang Minh";
}

function normalizeEnchantments(rawJson) {
  const realms = unwrapArray(rawJson, ["badges", "enchantments"]);
  const result = [];
  const seenSlugs = new Set();

  for (const realmObj of realms) {
    const realm = mapRealmName(realmObj.name || realmObj.title || realmObj.realm);
    const candidates = [];

    if (Array.isArray(realmObj.groups)) {
      for (const group of realmObj.groups) {
        const level = toNumber(group.index ?? group.tier ?? group.level, 1);
        const clampedLevel = level >= 3 ? 3 : level === 2 ? 2 : 1;
        const skills = Array.isArray(group.skills) ? group.skills : [];

        for (const sk of skills) {
          const skName = sk.name || sk.title || sk.label;
          if (!skName) continue;
          const rawEffect = Array.isArray(sk.effects)
            ? sk.effects.join(" ")
            : String(sk.description || sk.effect || sk.title || "").trim();

          candidates.push({
            name: String(skName),
            slotLevel: clampedLevel,
            isMain: clampedLevel === 3,
            cooldown: String(sk.cooldown ?? sk.cd ?? "0s"),
            effect:
              rawEffect ||
              `Phù hiệu cấp ${clampedLevel} thuộc nhánh ${realm}.`,
            imageUrl: extractImageUrl(sk),
          });
        }
      }
    } else {
      const walk = (node, depthLevel = 1) => {
        if (!node) return;
        if (Array.isArray(node)) {
          for (const item of node) walk(item, depthLevel);
          return;
        }
        if (typeof node !== "object") return;

        const itemName = node.name || node.title || node.label;
        const itemEffect =
          node.description ??
          node.effect ??
          node.effects ??
          node.desc ??
          node.detail ??
          node.summary ??
          node.content ??
          node.text ??
          node.passive;

        if (itemName && itemEffect !== undefined) {
          const level = toNumber(node.tier ?? node.level ?? node.slotLevel ?? node.stage, depthLevel);
          const clampedLevel = level >= 3 ? 3 : level === 2 ? 2 : 1;
          candidates.push({
            name: String(itemName),
            slotLevel: clampedLevel,
            isMain: Boolean(node.isMain ?? node.main ?? clampedLevel === 3),
            cooldown: String(node.cooldown ?? node.cd ?? "0s"),
            effect:
              (Array.isArray(itemEffect)
                ? itemEffect.join(" ")
                : String(itemEffect || "").trim()) ||
              `Phù hiệu cấp ${clampedLevel} thuộc nhánh ${realm}.`,
            imageUrl: extractImageUrl(node),
          });
        }

        for (const [k, v] of Object.entries(node)) {
          if (Array.isArray(v) || (v && typeof v === "object" && k !== "stats")) {
            const nextLevel = k.includes("3") || k.includes("main") ? 3 : k.includes("2") ? 2 : depthLevel;
            walk(v, nextLevel);
          }
        }
      };

      walk(realmObj, 1);
    }

    for (const c of candidates) {
      if (c.name === realmObj.name) continue;
      let slug = slugify(`${realm}-${c.name}`);
      if (seenSlugs.has(slug)) slug = `${slug}-${result.length}`;
      seenSlugs.add(slug);

      result.push({
        id: `ench-${slug}`,
        slug,
        name: c.name,
        realm,
        slotLevel: c.slotLevel,
        isMain: c.isMain,
        cooldown: c.cooldown,
        effect: c.effect,
        imageUrl: c.imageUrl,
      });
    }
  }

  return result;
}

function normalizeSpells(rawJson) {
  const list = unwrapArray(rawJson, ["spells"]);
  return list
    .map((s) => {
      const name = String(s.name || s.title || "").trim();
      if (!name) return null;
      const slug = slugify(s.slug || name);
      if (slug === "cam-tru") return null;
      const rawCd = s.cooldown ?? s.cd ?? "0";
      const cdStr = String(rawCd).endsWith("s") ? String(rawCd) : `${rawCd}s`;
      const unlockLevel =
        s.unlockLevel !== undefined ? toNumber(s.unlockLevel, 1) : undefined;
      return {
        slug,
        name,
        cooldown: cdStr,
        ...(unlockLevel !== undefined ? { unlockLevel } : {}),
        description: String(s.description || s.effect || s.desc || "").trim(),
        imageUrl: extractImageUrl(s) || `/images/spells/${slug}.svg`,
      };
    })
    .filter(Boolean);
}

async function enrichItemImagesFromGarena(items) {
  const existingCount = items.filter((i) => Boolean(i.imageUrl)).length;
  if (existingCount >= 10) return items;

  console.log("[import-full-data] items.json thiếu ảnh, thử lấy icon từ lienquan.garena.vn...");
  try {
    const res = await fetch("https://lienquan.garena.vn/gameplay/trang-bi/", {
      headers: { "User-Agent": "AOV-Meta-Hub-Importer/1.0" },
    });
    if (!res.ok) return items;
    const html = await res.text();

    const imgRegex = /<img[^>]+>/gi;
    const iconBySlug = new Map();
    let match;
    while ((match = imgRegex.exec(html)) !== null) {
      const tag = match[0];
      const srcMatch = tag.match(/(?:data-src|src)=["']([^"']+)["']/i);
      const altMatch = tag.match(/alt=["']([^"']+)["']/i);
      if (!srcMatch || !altMatch) continue;
      const src = srcMatch[1].startsWith("/")
        ? `https://lienquan.garena.vn${srcMatch[1]}`
        : srcMatch[1];
      const key = slugify(altMatch[1]);
      if (key && src) iconBySlug.set(key, src);
    }

    if (iconBySlug.size === 0) return items;
    return items.map((item) => ({
      ...item,
      imageUrl: item.imageUrl || iconBySlug.get(item.slug),
    }));
  } catch {
    return items;
  }
}

async function main() {
  console.log("[import-full-data] Downloading datasets from MLuc24/lien-quan-data...");
  const [rawHeroes, rawItems, rawRunes, rawBadges, rawSpells] = await Promise.all([
    fetchJsonWithFallback("heroes.json"),
    fetchJsonWithFallback("items.json"),
    fetchJsonWithFallback("runes.json"),
    fetchJsonWithFallback("badges.json"),
    fetchJsonWithFallback("spells.json").catch(() => []),
  ]);

  const heroes = normalizeHeroes(rawHeroes);
  const items = await enrichItemImagesFromGarena(normalizeItems(rawItems));
  const arcana = normalizeArcana(rawRunes);
  const enchantments = normalizeEnchantments(rawBadges);
  const spells = normalizeSpells(rawSpells);

  if (enchantments.length === 0) {
    console.warn(
      "[import-full-data] Chú ý: badges.json có cấu trúc khác dự kiến, sample:",
      JSON.stringify(rawBadges).slice(0, 400)
    );
  }

  const output = {
    importedAt: new Date().toISOString(),
    source: "MLuc24/lien-quan-data",
    heroes,
    items,
    arcana,
    enchantments,
    spells,
  };

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(output, null, 2), "utf8");

  const itemsWithImg = items.filter((i) => Boolean(i.imageUrl)).length;
  console.log(`[import-full-data] Saved to ${OUT_PATH}`);
  console.log(
    `  - Tướng: ${heroes.length}\n  - Trang bị: ${items.length} (có ảnh: ${itemsWithImg})\n  - Bảng ngọc: ${arcana.length}\n  - Phù hiệu: ${enchantments.length}\n  - Phép bổ trợ: ${spells.length}`
  );
  console.log(
    "\nNếu đang ở Local Preview Mode, refresh lại http://localhost:3000 là thấy ngay toàn bộ dữ liệu!"
  );
  console.log(
    "Nếu đã kết nối PostgreSQL, chạy thêm `npm run db:seed` để đẩy toàn bộ vào DB."
  );
}

main().catch((err) => {
  console.error("[import-full-data] Failed:", err);
  process.exit(1);
});
