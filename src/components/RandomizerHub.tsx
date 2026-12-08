"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Check,
  ChevronDown,
  Compass,
  Copy,
  Dices,
  Flame,
  HelpCircle,
  History,
  Lightbulb,
  Lock,
  LockOpen,
  Menu,
  Pencil,
  RotateCcw,
  Shield,
  Shuffle,
  Sparkles,
  Swords,
  Target,
  Trash2,
  Users,
  Wand2,
  X,
} from "lucide-react";
import { useSidebarControl } from "@/components/AppShell";
import { EntityImage } from "@/components/EntityImage";
import { formatStatLines } from "@/lib/stats-calculator";
import {
  assignTeamNormalLanes,
  buildSingleLoadout,
  computeLoadoutStats,
  createRng,
  enforceCdrOnItems,
  generateSeedCode,
  hasSupportItemInBuild,
  isJungleItem,
  isSupportItem,
  optimizeLoadout,
  pickHeroForLane,
  pickOptimalLane,
  RANDOM_LANES,
  rerollSingleItemSlot,
  resolveSpellCatalog,
  rollAllPlayers,
  rollColorSetup,
  rollMainEnchantmentRealm,
  rollSixItems,
  rollSpellForLane,
  rollSubEnchantmentRealm,
  sumArcanaStats,
  sumColorStats,
  type ArcanaColorSetup,
  type ArcanaMode,
  type PlayerLoadout,
  type PlayerLocks,
  type RandomHistoryEntry,
  type RandomLane,
  type RollStyle,
  type SummonerSpell,
  type TeamMode,
  type TeamSide,
} from "@/lib/randomizer";
import type {
  ArcanaColor,
  ArcanaData,
  EnchantmentData,
  HeroData,
  ItemData,
  SpellData,
} from "@/types/aov";

const HISTORY_STORAGE_KEY = "aov_random_history_v1";
const MAX_HISTORY = 20;

const ROLE_VI: Record<string, string> = {
  Warrior: "Đấu sĩ",
  Assassin: "Sát thủ",
  Mage: "Pháp sư",
  Marksman: "Xạ thủ",
  Tank: "Đỡ đòn",
  Support: "Trợ thủ",
};

const LANE_ICON_MAP: Record<RandomLane, typeof Swords> = {
  "ĐI RỪNG": Compass,
  "ĐƯỜNG TÀ THẦN": Swords,
  "ĐƯỜNG GIỮA": Sparkles,
  "ĐƯỜNG RỒNG": Flame,
  "TRỢ THỦ": Shield,
};

type DraftPlayerSlot = { id: string | null; name: string };

interface RandomizerHubProps {
  heroes: HeroData[];
  items: ItemData[];
  arcana: ArcanaData[];
  enchantments: EnchantmentData[];
  spells?: SpellData[];
}

export function RandomizerHub({
  heroes,
  items,
  arcana,
  enchantments,
  spells,
}: RandomizerHubProps) {
  const { toggleSidebar } = useSidebarControl();
  const [spellCatalog, setSpellCatalog] = useState<SummonerSpell[]>(() =>
    resolveSpellCatalog(spells)
  );
  const [playerInput, setPlayerInput] = useState("");
  const [explicitTeams, setExplicitTeams] = useState<{
    blue: string[];
    red: string[];
  }>({
    blue: [],
    red: [],
  });
  const [teamMode, setTeamMode] = useState<TeamMode>("team5");
  const [rollStyle, setRollStyle] = useState<RollStyle>("chaos");
  const [rollStyleDropdownOpen, setRollStyleDropdownOpen] = useState(false);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (!(e.target as HTMLElement).closest(".roll-style-dropdown-container")) {
        setRollStyleDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function rollSoloLoadout(seed: string, style: RollStyle = rollStyle) {
    const rng = createRng(seed);
    return buildSingleLoadout({
      id: "solo-default",
      playerName: "",
      team: "blue",
      heroes,
      items,
      arcana,
      enchantments,
      arcanaMode,
      usedHeroSlugsInTeam: new Set(),
      teamAlreadyHasSupport: false,
      rng,
      spellsCatalog: spellCatalog,
      rollStyle: style,
    });
  }

  const [arcanaMode, setArcanaMode] = useState<ArcanaMode>("cluster");
  const [currentSeed, setCurrentSeed] = useState<string>("AOV-START1");

  const [players, setPlayers] = useState<PlayerLoadout[]>([]);
  const [soloPlayer, setSoloPlayer] = useState<PlayerLoadout | null>(() =>
    rollSoloLoadout("AOV-START1", "chaos")
  );

  const [activePlayerId, setActivePlayerId] = useState<string>("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [historyOpen, setHistoryOpen] = useState(false);
  const [statsModalOpen, setStatsModalOpen] = useState(false);
  const [optimizeHelpOpen, setOptimizeHelpOpen] = useState(false);
  const [playerModalOpen, setPlayerModalOpen] = useState(false);
  const [modalTeamMode, setModalTeamMode] = useState<TeamMode>("team5");
  const [quickNamesDraft, setQuickNamesDraft] = useState("");
  const [team5Draft, setTeam5Draft] = useState<DraftPlayerSlot[]>([]);
  const [blueDraft, setBlueDraft] = useState<DraftPlayerSlot[]>([]);
  const [redDraft, setRedDraft] = useState<DraftPlayerSlot[]>([]);
  const [history, setHistory] = useState<RandomHistoryEntry[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Hydrate official Garena PNG icons for spells that exist in upstream spells.json
  useEffect(() => {
    const needsRemoteIcons = spellCatalog.some(
      (s) =>
        s.slug !== "dich-chuyen" &&
        s.slug !== "ma-chung-hac-am" &&
        !s.imageUrl.startsWith("http")
    );
    if (!needsRemoteIcons) return;

    let cancelled = false;
    fetch("https://cdn.jsdelivr.net/gh/MLuc24/lien-quan-data@main/data/spells.json")
      .then((res) => (res.ok ? res.json() : null))
      .then((raw) => {
        if (cancelled || !raw) return;
        const list = Array.isArray(raw) ? raw : raw.spells || raw.data || [];
        if (!Array.isArray(list) || list.length === 0) return;

        const nextCatalog = resolveSpellCatalog(list);
        setSpellCatalog(nextCatalog);
        setPlayers((prev) =>
          prev.map((p) => {
            const updatedSpell = nextCatalog.find(
              (sp) => sp.slug === p.spell.slug
            );
            return updatedSpell ? { ...p, spell: updatedSpell } : p;
          })
        );
      })
      .catch(() => {
        // Keep local fallback icons
      });

    return () => {
      cancelled = true;
    };
  }, [spellCatalog]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as RandomHistoryEntry[];
        if (Array.isArray(parsed)) setHistory(parsed.slice(0, MAX_HISTORY));
      }
    } catch {
      // Ignore invalid localStorage
    }
  }, []);

  function saveToHistory(
    seed: string,
    mode: TeamMode,
    rolledPlayers: PlayerLoadout[],
    activeId: string
  ) {
    const entry: RandomHistoryEntry = {
      id: `${Date.now()}-${seed}`,
      seed,
      createdAt: new Date().toISOString(),
      teamMode: mode,
      players: rolledPlayers,
      activePlayerId: activeId,
    };
    setHistory((prev) => {
      const next = [entry, ...prev].slice(0, MAX_HISTORY);
      try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      return next;
    });
  }

  const activePlayer = useMemo(() => {
    if (players.length > 0) {
      return players.find((p) => p.id === activePlayerId) ?? players[0] ?? null;
    }
    return soloPlayer;
  }, [players, activePlayerId, soloPlayer]);

  const blueTeam = useMemo(
    () =>
      players.length > 0
        ? players.filter((p) => p.team === "blue")
        : soloPlayer
        ? [soloPlayer]
        : [],
    [players, soloPlayer]
  );
  const redTeam = useMemo(
    () =>
      players.length > 0 ? players.filter((p) => p.team === "red") : [],
    [players, soloPlayer]
  );

  function teamHasSupportExcluding(
    team: "blue" | "red",
    excludePlayerId: string
  ): boolean {
    if (players.length === 0) {
      return soloPlayer
        ? hasSupportItemInBuild(soloPlayer.items) && soloPlayer.id !== excludePlayerId
        : false;
    }
    return players.some(
      (p) =>
        p.team === team &&
        p.id !== excludePlayerId &&
        hasSupportItemInBuild(p.items)
    );
  }

  function hasAnyLock(locks: PlayerLocks): boolean {
    return (
      locks.hero ||
      locks.lane ||
      locks.spell ||
      locks.mainEnchantment ||
      locks.subEnchantment ||
      locks.arcanaRed ||
      locks.arcanaPurple ||
      locks.arcanaGreen ||
      locks.items.some(Boolean)
    );
  }

  function handleFullRoll(
    nextMode: TeamMode = teamMode,
    nextStyle: RollStyle = rollStyle,
    overrideInput: string = playerInput,
    overrideTeams: { blue: string[]; red: string[] } = explicitTeams
  ) {
    const seed = generateSeedCode();
    const rng = createRng(seed);

    if (players.length === 0) {
      const rolledSolo = rollSoloLoadout(seed, nextStyle);
      setCurrentSeed(seed);
      setSoloPlayer(rolledSolo);
      setSelectedIds(new Set());
      return;
    }

    const parsedRaw = overrideInput
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const normalizedInput = parsedRaw.join(", ");
    const resolvedMode: TeamMode =
      parsedRaw.length > 5 ? "versus" : nextMode;

    if (resolvedMode !== teamMode) {
      setTeamMode(resolvedMode);
    }

    const canPreserveLocks =
      resolvedMode === teamMode &&
      normalizedInput === playerInput &&
      players.length > 0 &&
      players.some((p) => hasAnyLock(p.locks));

    if (!canPreserveLocks) {
      const rolled = rollAllPlayers({
        playerNamesInput: normalizedInput,
        teamMode: resolvedMode,
        arcanaMode,
        heroes,
        items,
        arcana,
        enchantments,
        seedCode: seed,
        spellsCatalog: spellCatalog,
        rollStyle: nextStyle,
        explicitTeams:
          resolvedMode === "versus" &&
          overrideTeams.blue.length + overrideTeams.red.length > 0
            ? overrideTeams
            : undefined,
      });
      const nextActiveId = rolled[0]?.id ?? "";
      setCurrentSeed(seed);
      setPlayers(rolled);
      setActivePlayerId(nextActiveId);
      setSelectedIds(new Set());
      saveToHistory(seed, resolvedMode, rolled, nextActiveId);
      return;
    }

    const usedBlue = new Set(
      players
        .filter((p) => p.team === "blue" && p.locks.hero)
        .map((p) => p.hero.slug)
    );
    const usedRed = new Set(
      players
        .filter((p) => p.team === "red" && p.locks.hero)
        .map((p) => p.hero.slug)
    );
    let supBlue = false;
    let supRed = false;

    const assignLanesForList = (
      subset: PlayerLoadout[],
      preReserved?: Set<RandomLane>
    ): Map<string, RandomLane> => {
      const taken = new Set<RandomLane>(preReserved ?? []);
      const lockedMap = new Map<number, RandomLane>();
      subset.forEach((p, idx) => {
        if (p.locks.lane) {
          lockedMap.set(idx, p.lane);
          taken.add(p.lane);
        }
      });
      subset.forEach((p, idx) => {
        if (!p.locks.lane && p.locks.hero) {
          const opt = pickOptimalLane(p.hero);
          if (!taken.has(opt)) {
            lockedMap.set(idx, opt);
            taken.add(opt);
          }
        }
      });
      const lanes = assignTeamNormalLanes(
        subset.length,
        rng,
        lockedMap,
        preReserved
      );
      return new Map(subset.map((p, idx) => [p.id, lanes[idx]]));
    };

    const normalLaneById = new Map<string, RandomLane>();
    if (rollStyle === "normal" || rollStyle === "optimal") {
      const blueLanes = assignLanesForList(
        players.filter((p) => p.team === "blue")
      );
      const redLanes = assignLanesForList(
        players.filter((p) => p.team === "red")
      );
      blueLanes.forEach((l, id) => normalLaneById.set(id, l));
      redLanes.forEach((l, id) => normalLaneById.set(id, l));
    }

    const updated = players.map((p) => {
      const usedSet = p.team === "blue" ? usedBlue : usedRed;
      const hasSup = p.team === "blue" ? supBlue : supRed;
      const nextLoadout = buildSingleLoadout({
        id: p.id,
        playerName: p.playerName,
        team: p.team,
        heroes,
        items,
        arcana,
        enchantments,
        arcanaMode,
        usedHeroSlugsInTeam: usedSet,
        teamAlreadyHasSupport: hasSup,
        rng,
        existing: p,
        spellsCatalog: spellCatalog,
        rollStyle: nextStyle,
        assignedLane: normalLaneById.get(p.id),
      });
      if (hasSupportItemInBuild(nextLoadout.items)) {
        if (p.team === "blue") supBlue = true;
        else supRed = true;
      }
      return nextLoadout;
    });

    setCurrentSeed(seed);
    setPlayers(updated);
    setSelectedIds(new Set());
    saveToHistory(seed, resolvedMode, updated, activePlayerId);
  }

  function handleRollSelected() {
    if (selectedIds.size === 0) {
      handleFullRoll();
      return;
    }

    const seed = generateSeedCode();
    const rng = createRng(seed);

    const usedBlue = new Set(
      players
        .filter(
          (p) =>
            p.team === "blue" && (!selectedIds.has(p.id) || p.locks.hero)
        )
        .map((p) => p.hero.slug)
    );
    const usedRed = new Set(
      players
        .filter(
          (p) =>
            p.team === "red" && (!selectedIds.has(p.id) || p.locks.hero)
        )
        .map((p) => p.hero.slug)
    );

    let supportBlue = players.some(
      (p) =>
        p.team === "blue" &&
        !selectedIds.has(p.id) &&
        hasSupportItemInBuild(p.items)
    );
    let supportRed = players.some(
      (p) =>
        p.team === "red" &&
        !selectedIds.has(p.id) &&
        hasSupportItemInBuild(p.items)
    );

    const normalLaneById = new Map<string, RandomLane>();
    if (rollStyle === "normal" || rollStyle === "optimal") {
      (["blue", "red"] as const).forEach((team) => {
        const reserved = new Set<RandomLane>(
          players
            .filter((p) => p.team === team && !selectedIds.has(p.id))
            .map((p) => p.lane)
        );
        const toRoll = players.filter(
          (p) => p.team === team && selectedIds.has(p.id)
        );
        const lockedMap = new Map<number, RandomLane>();
        toRoll.forEach((p, idx) => {
          if (p.locks.lane) {
            lockedMap.set(idx, p.lane);
            reserved.add(p.lane);
          }
        });
        toRoll.forEach((p, idx) => {
          if (!p.locks.lane && p.locks.hero) {
            const opt = pickOptimalLane(p.hero);
            if (!reserved.has(opt)) {
              lockedMap.set(idx, opt);
              reserved.add(opt);
            }
          }
        });
        const assigned = assignTeamNormalLanes(
          toRoll.length,
          rng,
          lockedMap,
          reserved
        );
        toRoll.forEach((p, idx) => normalLaneById.set(p.id, assigned[idx]));
      });
    }

    const updated = players.map((p) => {
      if (!selectedIds.has(p.id)) return p;
      const usedSet = p.team === "blue" ? usedBlue : usedRed;
      const hasSup = p.team === "blue" ? supportBlue : supportRed;

      const nextLoadout = buildSingleLoadout({
        id: p.id,
        playerName: p.playerName,
        team: p.team,
        heroes,
        items,
        arcana,
        enchantments,
        arcanaMode,
        usedHeroSlugsInTeam: usedSet,
        teamAlreadyHasSupport: hasSup,
        rng,
        existing: p,
        spellsCatalog: spellCatalog,
        rollStyle,
        assignedLane: normalLaneById.get(p.id),
      });

      if (hasSupportItemInBuild(nextLoadout.items)) {
        if (p.team === "blue") supportBlue = true;
        else supportRed = true;
      }

      return nextLoadout;
    });

    setCurrentSeed(seed);
    setPlayers(updated);
    saveToHistory(seed, teamMode, updated, activePlayerId);
  }

  function updateActivePlayer(updater: (current: PlayerLoadout) => PlayerLoadout) {
    if (!activePlayer) return;
    if (players.length === 0) {
      setSoloPlayer(updater(soloPlayer!));
      return;
    }
    setPlayers((prev) =>
      prev.map((p) => (p.id === activePlayer.id ? updater(p) : p))
    );
  }

  function toggleLock(field: Exclude<keyof PlayerLocks, "items">) {
    updateActivePlayer((cur) => ({
      ...cur,
      locks: { ...cur.locks, [field]: !cur.locks[field] },
    }));
  }

  function toggleItemLock(idx: number) {
    updateActivePlayer((cur) => {
      const nextItems = [...cur.locks.items] as PlayerLocks["items"];
      nextItems[idx] = !nextItems[idx];
      return { ...cur, locks: { ...cur.locks, items: nextItems } };
    });
  }

  function rerollHeroOnly() {
    if (!activePlayer) return;
    const rng = createRng(generateSeedCode());
    const usedByTeammates = new Set(
      players
        .filter((p) => p.team === activePlayer.team && p.id !== activePlayer.id)
        .map((p) => p.hero.slug)
    );
    const pool = heroes.filter(
      (h) => !usedByTeammates.has(h.slug) && h.slug !== activePlayer.hero.slug
    );
    if (rollStyle === "normal" || rollStyle === "optimal") {
      const nextHero =
        pickHeroForLane(
          activePlayer.lane,
          pool.length > 0 ? pool : heroes,
          rng
        ) ?? heroes[Math.floor(rng() * heroes.length)];
      const teamSup = teamHasSupportExcluding(activePlayer.team, activePlayer.id);
      if (rollStyle === "optimal") {
        const optimized = optimizeLoadout(
          { ...activePlayer, hero: nextHero },
          items,
          arcana,
          enchantments,
          teamSup,
          rng,
          spellCatalog,
          activePlayer.lane
        );
        updateActivePlayer(() => optimized);
        setArcanaMode(optimized.arcana.mode);
        return;
      } else {
        const isMage = nextHero.roles.includes("Mage");
        const nextItems = rollSixItems(
          items,
          activePlayer.spell,
          activePlayer.lane,
          teamSup,
          activePlayer.arcana.totalStats.cooldownReductionPct,
          rng,
          activePlayer.items,
          activePlayer.locks.items,
          isMage,
          true
        );
        const stats = computeLoadoutStats(nextHero, nextItems, activePlayer.arcana);
        updateActivePlayer((p) => (p ? { ...p, hero: nextHero, items: nextItems, optimization: undefined, ...stats } : p));
        return;
      }
    }

    const nextHero =
      pool[Math.floor(rng() * pool.length)] ??
      heroes[Math.floor(rng() * heroes.length)];

    const stats = computeLoadoutStats(
      nextHero,
      activePlayer.items,
      activePlayer.arcana
    );
    updateActivePlayer((cur) => ({
      ...cur,
      hero: nextHero,
      optimization: undefined,
      ...stats,
    }));
  }

  function rerollLaneOnly() {
    if (!activePlayer) return;
    const rng = createRng(generateSeedCode());
    const candidates = RANDOM_LANES.filter((l) => l !== activePlayer.lane);
    const nextLane = candidates[Math.floor(rng() * candidates.length)];

    let nextSpell = activePlayer.spell;
    if (nextLane === "ĐI RỪNG") {
      nextSpell = rollSpellForLane("ĐI RỪNG", rng, undefined, spellCatalog);
    } else if (nextSpell.slug === "trung-tri") {
      nextSpell = rollSpellForLane(nextLane, rng, undefined, spellCatalog);
    }

    const teamSup = teamHasSupportExcluding(activePlayer.team, activePlayer.id);
    const needItemFix =
      (nextLane !== "TRỢ THỦ" && activePlayer.items.some(isSupportItem)) ||
      (nextSpell.slug !== "trung-tri" && activePlayer.items.some(isJungleItem));

    const nextItems = needItemFix
      ? rollSixItems(
          items,
          nextSpell,
          nextLane,
          teamSup,
          activePlayer.arcana.totalStats.cooldownReductionPct,
          rng
        )
      : activePlayer.items;

    const stats = computeLoadoutStats(
      activePlayer.hero,
      nextItems,
      activePlayer.arcana
    );
    updateActivePlayer((cur) => ({
      ...cur,
      lane: nextLane,
      spell: nextSpell,
      items: nextItems,
      optimization: undefined,
      ...stats,
    }));
  }

  function rerollItemSlotOnly(slotIndex: number) {
    if (!activePlayer) return;
    const rng = createRng(generateSeedCode());
    const teamSup = teamHasSupportExcluding(activePlayer.team, activePlayer.id);
    const updated = rerollSingleItemSlot(
      activePlayer,
      slotIndex,
      items,
      teamSup,
      rng
    );
    updateActivePlayer(() => updated);
  }

  function rerollSpellOnly() {
    if (!activePlayer) return;
    const rng = createRng(generateSeedCode());
    const nextSpell = rollSpellForLane(
      activePlayer.lane,
      rng,
      activePlayer.spell.slug,
      spellCatalog
    );
    const teamSup = teamHasSupportExcluding(activePlayer.team, activePlayer.id);

    const nextItems =
      nextSpell.slug !== "trung-tri" && activePlayer.items.some(isJungleItem)
        ? rollSixItems(
            items,
            nextSpell,
            activePlayer.lane,
            teamSup,
            activePlayer.arcana.totalStats.cooldownReductionPct,
            rng
          )
        : activePlayer.items;

    const stats = computeLoadoutStats(
      activePlayer.hero,
      nextItems,
      activePlayer.arcana
    );
    updateActivePlayer((cur) => ({
      ...cur,
      spell: nextSpell,
      items: nextItems,
      optimization: undefined,
      ...stats,
    }));
  }

  function rerollMainEnchantmentOnly() {
    if (!activePlayer) return;
    const rng = createRng(generateSeedCode());
    const main = rollMainEnchantmentRealm(
      enchantments,
      rng,
      activePlayer.enchantments.subRealm
    );
    updateActivePlayer((cur) => ({
      ...cur,
      enchantments: { ...cur.enchantments, ...main },
      optimization: undefined,
    }));
  }

  function rerollSubEnchantmentOnly() {
    if (!activePlayer) return;
    const rng = createRng(generateSeedCode());
    const sub = rollSubEnchantmentRealm(
      enchantments,
      activePlayer.enchantments.mainRealm,
      rng
    );
    updateActivePlayer((cur) => ({
      ...cur,
      enchantments: { ...cur.enchantments, ...sub },
      optimization: undefined,
    }));
  }

  function rerollArcanaColorOnly(color: ArcanaColor, overrideMode?: ArcanaMode) {
    if (!activePlayer) return;
    const rng = createRng(generateSeedCode());
    const modeToUse = overrideMode ?? arcanaMode;
    const nextBlock = rollColorSetup(color, arcana, modeToUse, rng);

    const red = color === "Đỏ" ? nextBlock : activePlayer.arcana.red;
    const purple = color === "Tím" ? nextBlock : activePlayer.arcana.purple;
    const green = color === "Xanh" ? nextBlock : activePlayer.arcana.green;

    const nextArcana = {
      mode: modeToUse,
      red,
      purple,
      green,
      totalStats: sumArcanaStats(red, purple, green),
    };

    const teamSup = teamHasSupportExcluding(activePlayer.team, activePlayer.id);
    const nextItems = enforceCdrOnItems(
      activePlayer.items,
      items,
      activePlayer.spell,
      activePlayer.lane,
      teamSup,
      nextArcana.totalStats.cooldownReductionPct,
      rng,
      activePlayer.locks.items
    );

    const stats = computeLoadoutStats(activePlayer.hero, nextItems, nextArcana);
    updateActivePlayer((cur) => ({
      ...cur,
      arcana: nextArcana,
      items: nextItems,
      optimization: undefined,
      ...stats,
    }));
  }

  function handleChangeArcanaMode(mode: ArcanaMode) {
    setArcanaMode(mode);
    if (!activePlayer) return;
    const rng = createRng(generateSeedCode());
    const red = activePlayer.locks.arcanaRed
      ? activePlayer.arcana.red
      : rollColorSetup("Đỏ", arcana, mode, rng);
    const purple = activePlayer.locks.arcanaPurple
      ? activePlayer.arcana.purple
      : rollColorSetup("Tím", arcana, mode, rng);
    const green = activePlayer.locks.arcanaGreen
      ? activePlayer.arcana.green
      : rollColorSetup("Xanh", arcana, mode, rng);

    const nextArcana = {
      mode,
      red,
      purple,
      green,
      totalStats: sumArcanaStats(red, purple, green),
    };
    const teamSup = teamHasSupportExcluding(activePlayer.team, activePlayer.id);
    const nextItems = enforceCdrOnItems(
      activePlayer.items,
      items,
      activePlayer.spell,
      activePlayer.lane,
      teamSup,
      nextArcana.totalStats.cooldownReductionPct,
      rng,
      activePlayer.locks.items
    );
    const stats = computeLoadoutStats(activePlayer.hero, nextItems, nextArcana);
    updateActivePlayer((cur) => ({
      ...cur,
      arcana: nextArcana,
      items: nextItems,
      optimization: undefined,
      ...stats,
    }));
  }

  function handleOptimizeStats() {
    if (!activePlayer) return;
    const rng = createRng(generateSeedCode());
    const teamSup = teamHasSupportExcluding(activePlayer.team, activePlayer.id);
    const optimized = optimizeLoadout(
      activePlayer,
      items,
      arcana,
      enchantments,
      teamSup,
      rng,
      spellCatalog
    );
    updateActivePlayer(() => optimized);
    setArcanaMode(optimized.arcana.mode);
  }

  function togglePlayerCheckbox(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleToggleRollStyle() {
    const nextStyle: RollStyle =
      rollStyle === "chaos"
        ? "normal"
        : rollStyle === "normal"
        ? "optimal"
        : "chaos";
    setRollStyle(nextStyle);
    handleFullRoll(teamMode, nextStyle);
  }

  function openPlayerModal() {
    setModalTeamMode(teamMode);
    setQuickNamesDraft(players.map((p) => p.playerName).join(", "));
    if (teamMode === "team5") {
      setTeam5Draft(players.map((p) => ({ id: p.id, name: p.playerName })));
    } else {
      const curBlue = players
        .filter((p) => p.team === "blue")
        .map((p) => ({ id: p.id, name: p.playerName }));
      const curRed = players
        .filter((p) => p.team === "red")
        .map((p) => ({ id: p.id, name: p.playerName }));
      if (curBlue.length + curRed.length > 0) {
        setBlueDraft(curBlue);
        setRedDraft(curRed);
      } else {
        setBlueDraft(explicitTeams.blue.map((name) => ({ id: null, name })));
        setRedDraft(explicitTeams.red.map((name) => ({ id: null, name })));
      }
    }
    setPlayerModalOpen(true);
  }

  function splitIntoTwoTeams(list: DraftPlayerSlot[]) {
    const half = Math.ceil(list.length / 2);
    setBlueDraft(list.slice(0, half));
    setRedDraft(list.slice(half));
    setModalTeamMode("versus");
  }

  function handleQuickNamesChange(value: string) {
    setQuickNamesDraft(value);
    const parsed = value
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const existingPool =
      modalTeamMode === "team5" ? team5Draft : [...blueDraft, ...redDraft];
    const usedExistingIds = new Set<string>();

    const nextSlots: DraftPlayerSlot[] = parsed.map((name, idx) => {
      const byName = existingPool.find(
        (s) => s.id && !usedExistingIds.has(s.id) && s.name === name
      );
      if (byName?.id) {
        usedExistingIds.add(byName.id);
        return { id: byName.id, name };
      }
      const byIndex = existingPool[idx];
      if (byIndex?.id && !usedExistingIds.has(byIndex.id)) {
        usedExistingIds.add(byIndex.id);
        return { id: byIndex.id, name };
      }
      return { id: null, name };
    });

    if (nextSlots.length > 5) {
      splitIntoTwoTeams(nextSlots);
    } else if (modalTeamMode === "team5") {
      setTeam5Draft(nextSlots);
    } else {
      const half = Math.ceil(nextSlots.length / 2);
      setBlueDraft(nextSlots.slice(0, half));
      setRedDraft(nextSlots.slice(half));
    }
  }

  function handleAddTeam5Player() {
    const next = [
      ...team5Draft,
      { id: null, name: `Người chơi ${team5Draft.length + 1}` },
    ];
    setQuickNamesDraft(next.map((s) => s.name).filter(Boolean).join(", "));
    if (next.length > 5) {
      splitIntoTwoTeams(next);
    } else {
      setTeam5Draft(next);
    }
  }

  function handleShuffleTeamsInDraft() {
    const all = [...blueDraft, ...redDraft]
      .map((s) => ({ ...s, name: s.name.trim() }))
      .filter((s) => s.name.length > 0);
    if (all.length === 0) return;
    const copy = [...all];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    const half = Math.floor(copy.length / 2);
    const blueCount =
      copy.length % 2 === 1 ? (Math.random() < 0.5 ? half + 1 : half) : half;
    setBlueDraft(copy.slice(0, blueCount));
    setRedDraft(copy.slice(blueCount));
  }

  function handleSavePlayerModal() {
    const rng = createRng(generateSeedCode());

    const buildOrReuse = (
      slot: DraftPlayerSlot,
      team: TeamSide,
      idx: number,
      usedHeroes: Set<string>,
      hasSupport: boolean,
      assignedLane?: RandomLane
    ): PlayerLoadout => {
      const existing = slot.id
        ? players.find((p) => p.id === slot.id)
        : undefined;
      if (existing) {
        usedHeroes.add(existing.hero.slug);
        return {
          ...existing,
          playerName: slot.name,
          team,
        };
      }
      return buildSingleLoadout({
        id: `p-${Date.now()}-${idx}-${team}`,
        playerName: slot.name,
        team,
        heroes,
        items,
        arcana,
        enchantments,
        arcanaMode,
        usedHeroSlugsInTeam: usedHeroes,
        teamAlreadyHasSupport: hasSupport,
        rng,
        spellsCatalog: spellCatalog,
        rollStyle,
        assignedLane,
      });
    };

    const rawList: { slot: DraftPlayerSlot; team: TeamSide }[] = [];
    let resolvedMode: TeamMode = modalTeamMode;

    if (modalTeamMode === "team5") {
      const cleaned = team5Draft
        .map((s) => ({ ...s, name: s.name.trim() }))
        .filter((s) => s.name.length > 0);

      if (cleaned.length === 0) {
        rawList.push({
          slot: { id: null, name: "Người chơi 1" },
          team: "blue",
        });
      } else if (cleaned.length > 5) {
        resolvedMode = "versus";
        const half = Math.ceil(cleaned.length / 2);
        cleaned.forEach((slot, idx) =>
          rawList.push({ slot, team: idx < half ? "blue" : "red" })
        );
      } else {
        cleaned.forEach((slot) => rawList.push({ slot, team: "blue" }));
      }
    } else {
      const cleanedBlue = blueDraft
        .map((s) => ({ ...s, name: s.name.trim() }))
        .filter((s) => s.name.length > 0);
      const cleanedRed = redDraft
        .map((s) => ({ ...s, name: s.name.trim() }))
        .filter((s) => s.name.length > 0);

      if (cleanedBlue.length + cleanedRed.length === 0) {
        resolvedMode = "team5";
        rawList.push({
          slot: { id: null, name: "Người chơi 1" },
          team: "blue",
        });
      } else {
        cleanedBlue.forEach((slot) => rawList.push({ slot, team: "blue" }));
        cleanedRed.forEach((slot) => rawList.push({ slot, team: "red" }));
      }
    }

    const usedBlue = new Set(
      rawList
        .filter((x) => x.team === "blue" && x.slot.id)
        .map((x) => players.find((p) => p.id === x.slot.id)?.hero.slug)
        .filter((s): s is string => Boolean(s))
    );
    const usedRed = new Set(
      rawList
        .filter((x) => x.team === "red" && x.slot.id)
        .map((x) => players.find((p) => p.id === x.slot.id)?.hero.slug)
        .filter((s): s is string => Boolean(s))
    );

    let supBlue = rawList.some((x) => {
      if (x.team !== "blue" || !x.slot.id) return false;
      const p = players.find((pl) => pl.id === x.slot.id);
      return p ? hasSupportItemInBuild(p.items) : false;
    });
    let supRed = rawList.some((x) => {
      if (x.team !== "red" || !x.slot.id) return false;
      const p = players.find((pl) => pl.id === x.slot.id);
      return p ? hasSupportItemInBuild(p.items) : false;
    });

    const newSlotLanes = new Map<number, RandomLane>();
    if (rollStyle === "normal" || rollStyle === "optimal") {
      (["blue", "red"] as const).forEach((team) => {
        const reserved = new Set<RandomLane>(
          rawList
            .filter((x) => x.team === team && x.slot.id)
            .map((x) => players.find((p) => p.id === x.slot.id)?.lane)
            .filter((l): l is RandomLane => Boolean(l))
        );
        const newIndices = rawList
          .map((x, idx) => ({ ...x, idx }))
          .filter(
            (x) =>
              x.team === team &&
              (!x.slot.id || !players.some((p) => p.id === x.slot.id))
          );
        const assigned = assignTeamNormalLanes(
          newIndices.length,
          rng,
          undefined,
          reserved
        );
        newIndices.forEach((item, i) => newSlotLanes.set(item.idx, assigned[i]));
      });
    }

    const nextPlayers = rawList.map(({ slot, team }, idx) => {
      const usedSet = team === "blue" ? usedBlue : usedRed;
      const hasSup = team === "blue" ? supBlue : supRed;
      const loadout = buildOrReuse(
        slot,
        team,
        idx,
        usedSet,
        hasSup,
        newSlotLanes.get(idx)
      );
      if (hasSupportItemInBuild(loadout.items)) {
        if (team === "blue") supBlue = true;
        else supRed = true;
      }
      return loadout;
    });

    const nextBlueNames = nextPlayers
      .filter((p) => p.team === "blue")
      .map((p) => p.playerName);
    const nextRedNames = nextPlayers
      .filter((p) => p.team === "red")
      .map((p) => p.playerName);
    const nextInput = nextPlayers.map((p) => p.playerName).join(", ");

    setTeamMode(resolvedMode);
    setPlayerInput(nextInput);
    if (resolvedMode === "versus") {
      setExplicitTeams({ blue: nextBlueNames, red: nextRedNames });
    }
    setPlayers(nextPlayers);
    setActivePlayerId((cur) =>
      nextPlayers.some((p) => p.id === cur) ? cur : (nextPlayers[0]?.id ?? "")
    );
    setSelectedIds((prev) => {
      const validIds = new Set(nextPlayers.map((p) => p.id));
      return new Set([...prev].filter((id) => validIds.has(id)));
    });
    setPlayerModalOpen(false);
  }

  function handleSwitchTeamMode(nextMode: TeamMode) {
    const names = playerInput
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const effectiveMode: TeamMode =
      names.length > 5 || players.length > 5 ? "versus" : nextMode;

    setTeamMode(effectiveMode);
    const seed = generateSeedCode();
    let nextTeams = explicitTeams;
    if (effectiveMode === "versus") {
      const source = names.length > 0 ? names : ["Người chơi 1"];
      const half = Math.ceil(source.length / 2);
      nextTeams = { blue: source.slice(0, half), red: source.slice(half) };
      setExplicitTeams(nextTeams);
    }
    const safeInput = names.length > 0 ? names.join(", ") : "Người chơi 1";
    const rolled = rollAllPlayers({
      playerNamesInput: safeInput,
      teamMode: effectiveMode,
      arcanaMode,
      heroes,
      items,
      arcana,
      enchantments,
      seedCode: seed,
      spellsCatalog: spellCatalog,
      rollStyle,
      explicitTeams: effectiveMode === "versus" ? nextTeams : undefined,
    });
    const nextActiveId = rolled[0]?.id ?? "";
    setCurrentSeed(seed);
    setPlayers(rolled);
    setActivePlayerId(nextActiveId);
    setSelectedIds(new Set());
    saveToHistory(seed, effectiveMode, rolled, nextActiveId);
  }

  function handleReloadHistory(entry: RandomHistoryEntry) {
    setTeamMode(entry.teamMode);
    setCurrentSeed(entry.seed);
    setPlayers(entry.players);
    setActivePlayerId(entry.activePlayerId || entry.players[0]?.id || "");
    setSelectedIds(new Set());
    setHistoryOpen(false);
  }

  function handleCopyHistory(entry: RandomHistoryEntry) {
    const p =
      entry.players.find((x) => x.id === entry.activePlayerId) ??
      entry.players[0];
    if (!p) return;
    const text = [
      `[Bách Khoa Liên Quân - ${entry.seed}]`,
      `${p.playerName}: ${p.hero.name} (${p.lane})`,
      `Phép bổ trợ: ${p.spell.name}`,
      `Trang bị: ${p.items.map((i) => i.name).join(" -> ")}`,
      `Phù hiệu: [${p.enchantments.mainRealm}] ${p.enchantments.mainSlots
        .map((s) => s.name)
        .join(" / ")} + [${p.enchantments.subRealm}] ${p.enchantments.subSlots
        .map((s) => s.name)
        .join(" / ")}`,
    ].join("\n");
    navigator.clipboard?.writeText(text);
    setCopiedId(entry.id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  function handleDeleteHistory(id: string) {
    setHistory((prev) => {
      const next = prev.filter((e) => e.id !== id);
      try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }

  function renderPlayerTab(p: PlayerLoadout, forceTeamStyle = false) {
    const isActive = activePlayer?.id === p.id;
    const isChecked = selectedIds.has(p.id);
    const isBlue = p.team === "blue";

    const baseClasses = forceTeamStyle
      ? isActive
        ? isBlue
          ? "border-[#eab308] bg-sky-500/20 text-[#eab308] shadow-[0_0_12px_rgba(56,189,248,0.28)]"
          : "border-[#eab308] bg-rose-500/20 text-[#eab308] shadow-[0_0_12px_rgba(244,63,94,0.28)]"
        : isBlue
        ? "border-sky-500/60 bg-sky-500/10 text-sky-100 hover:border-sky-400"
        : "border-rose-500/60 bg-rose-500/10 text-rose-100 hover:border-rose-400"
      : isActive
      ? "border-[#eab308] bg-[#eab308]/15 text-[#eab308] shadow-[0_0_10px_rgba(234,179,8,0.2)]"
      : "border-slate-700 bg-[#0a0f18] text-slate-300 hover:border-slate-500";

    return (
      <div
        key={p.id}
        role="button"
        tabIndex={0}
        onClick={() => setActivePlayerId(p.id)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setActivePlayerId(p.id);
          }
        }}
        className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1 text-xs sm:text-sm font-semibold transition ${baseClasses}`}
      >
        <input
          type="checkbox"
          checked={isChecked}
          aria-label={`Chọn ${p.playerName}`}
          onClick={(e) => e.stopPropagation()}
          onChange={() => togglePlayerCheckbox(p.id)}
          className="h-3.5 w-3.5 rounded border-slate-600 accent-[#eab308] cursor-pointer"
        />
        <EntityImage
          src={p.hero.imageUrl}
          alt={p.hero.name}
          kind="hero"
          className="h-5 w-5 rounded-full border-slate-600"
          iconClassName="h-3 w-3 text-[#eab308]"
        />
        <span>
          {players.length === 0 || !p.playerName || p.playerName === "Người chơi 1"
            ? p.hero.name
            : `${p.playerName} (${p.hero.name})`}
        </span>
      </div>
    );
  }

  const ActiveLaneIcon = activePlayer
    ? LANE_ICON_MAP[activePlayer.lane] ?? Compass
    : Compass;

  const cdrPct = activePlayer?.bonusStats.cooldownReductionPct ?? 0;

  const fullArcanaLines = useMemo(
    () =>
      activePlayer
        ? formatStatLines(activePlayer.arcana.totalStats)
        : [],
    [activePlayer]
  );

  const rawAspd = activePlayer?.lv15MaxStats.rawAttackSpeedPct ?? 0;
  const aspdDisplay =
    rawAspd > 200
      ? `${rawAspd}% / 200% (dư ${Number((rawAspd - 200).toFixed(1))}%)`
      : `${rawAspd}% / 200%`;

  const rawCdr = activePlayer?.lv15MaxStats.rawCooldownReductionPct ?? 0;
  const cdrDisplay =
    rawCdr > 40
      ? `${rawCdr}% / 40% (dư ${Number((rawCdr - 40).toFixed(1))}%)`
      : `${rawCdr}% / 40%`;

  return (
    <div className="w-full rounded-2xl border border-[#eab308]/35 bg-[#0a0f18] p-3 sm:p-4 shadow-2xl flex flex-col gap-2.5 lg:h-full lg:overflow-hidden">
      {/* Header with inline ☰ Sidebar Toggle */}
      <header className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-b border-[#eab308]/25 pb-2">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleSidebar}
            title="Mở / đóng thanh điều hướng"
            aria-label="Mở hoặc đóng Sidebar"
            className="hidden lg:inline-flex items-center justify-center rounded-lg border border-[#eab308]/50 bg-[#111827] p-1.5 text-[#eab308] transition hover:bg-[#eab308] hover:text-slate-950"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="hidden sm:inline text-xs sm:text-sm font-mono text-slate-400">
            Seed: <strong className="text-amber-300">{currentSeed}</strong>
          </span>
        </div>

        <h1 className="flex-1 text-center text-base font-extrabold tracking-wide text-[#eab308] sm:text-xl lg:text-2xl">
          CÔNG CỤ RANDOM SIÊU CẤP — BÁCH KHOA LIÊN QUÂN
        </h1>

        <button
          type="button"
          onClick={() => setHistoryOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#eab308]/50 bg-[#111827] px-3 py-1.5 text-xs sm:text-sm font-semibold text-[#eab308] transition hover:bg-[#eab308]/10"
        >
          <History className="h-4 w-4" />
          <span>Lịch sử ({history.length})</span>
        </button>
      </header>

      {/* Control & Team Bar */}
      <section className="shrink-0 rounded-xl border border-[#eab308]/25 bg-[#0f1624] px-3 py-2 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative roll-style-dropdown-container">
            <button
              type="button"
              onClick={() => setRollStyleDropdownOpen((prev) => !prev)}
              title="Chọn chế độ quay"
              className={`inline-flex shrink-0 items-center gap-2 rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-bold transition ${
                rollStyle === "normal"
                  ? "border-emerald-400 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 shadow-[0_0_10px_rgba(52,211,153,0.2)]"
                  : rollStyle === "optimal"
                  ? "border-amber-400 bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 shadow-[0_0_10px_rgba(251,191,36,0.2)]"
                  : "border-[#eab308]/60 bg-[#eab308]/15 text-[#eab308] hover:bg-[#eab308]/25"
              }`}
            >
              {rollStyle === "normal" ? (
                <>
                  <Target className="h-4 w-4 shrink-0" />
                  <span>🎯 Random Bình Thường</span>
                </>
              ) : rollStyle === "optimal" ? (
                <>
                  <Sparkles className="h-4 w-4 shrink-0" />
                  <span>⚡ Random tối ưu (đang phát triển)</span>
                </>
              ) : (
                <>
                  <Dices className="h-4 w-4 shrink-0" />
                  <span>🎲 Random Toàn Bộ</span>
                </>
              )}
              <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${rollStyleDropdownOpen ? "rotate-180" : ""}`} />
            </button>

            {rollStyleDropdownOpen && (
              <div className="absolute top-full left-0 mt-2 w-72 z-50 rounded-xl border border-slate-700 bg-[#0f1624] shadow-2xl p-2 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setRollStyle("normal");
                    handleFullRoll(teamMode, "normal");
                    setRollStyleDropdownOpen(false);
                  }}
                  className={`w-full flex items-start justify-between gap-2 rounded-lg p-2 text-left transition ${
                    rollStyle === "normal" ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40" : "hover:bg-slate-800 text-slate-200"
                  }`}
                >
                  <div>
                    <div className="font-bold flex items-center gap-1.5 text-xs sm:text-sm">
                      <Target className="h-4 w-4 shrink-0 text-emerald-400" />
                      <span>Random Bình Thường</span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                      Đội hình chuẩn meta đủ 5 đường đi, ngẫu nhiên theo chất tướng và đường.
                    </div>
                  </div>
                  {rollStyle === "normal" && <Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setRollStyle("optimal");
                    handleFullRoll(teamMode, "optimal");
                    setRollStyleDropdownOpen(false);
                  }}
                  className={`w-full flex items-start justify-between gap-2 rounded-lg p-2 text-left transition ${
                    rollStyle === "optimal" ? "bg-amber-500/20 text-amber-300 border border-amber-500/40" : "hover:bg-slate-800 text-slate-200"
                  }`}
                >
                  <div>
                    <div className="font-bold flex items-center gap-1.5 text-xs sm:text-sm">
                      <Sparkles className="h-4 w-4 shrink-0 text-amber-400" />
                      <span>Random Tối Ưu <span className="text-[10px] text-amber-400 font-normal">(đang phát triển)</span></span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                      Đội hình chuẩn meta kèm tối ưu hóa toàn diện trang bị, ngọc, phù hiệu meta.
                    </div>
                  </div>
                  {rollStyle === "optimal" && <Check className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setRollStyle("chaos");
                    handleFullRoll(teamMode, "chaos");
                    setRollStyleDropdownOpen(false);
                  }}
                  className={`w-full flex items-start justify-between gap-2 rounded-lg p-2 text-left transition ${
                    rollStyle === "chaos" ? "bg-yellow-500/20 text-yellow-300 border border-yellow-500/40" : "hover:bg-slate-800 text-slate-200"
                  }`}
                >
                  <div>
                    <div className="font-bold flex items-center gap-1.5 text-xs sm:text-sm">
                      <Dices className="h-4 w-4 shrink-0 text-yellow-400" />
                      <span>Random Toàn Bộ</span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                      Quay ngẫu nhiên mọi thành phần (tướng, đường, phép, ngọc, đồ).
                    </div>
                  </div>
                  {rollStyle === "chaos" && <Check className="h-4 w-4 text-yellow-400 shrink-0 mt-0.5" />}
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={openPlayerModal}
            title="Bấm để mở bảng nhập tên & chia đội"
            className="min-w-[200px] flex-1 flex items-center justify-between gap-2 rounded-lg border border-slate-700 bg-[#0a0f18] px-3 py-1.5 text-left text-xs sm:text-sm text-white transition hover:border-[#eab308]"
          >
            <span className="truncate">
              {teamMode === "versus" ? (
                <>
                  <span className="font-semibold text-sky-300">
                    Xanh ({blueTeam.length}):
                  </span>{" "}
                  {blueTeam.map((p) => p.playerName).join(", ")}{" "}
                  <span className="mx-1 text-slate-600">|</span>{" "}
                  <span className="font-semibold text-rose-300">
                    Đỏ ({redTeam.length}):
                  </span>{" "}
                  {redTeam.map((p) => p.playerName).join(", ")}
                </>
              ) : (
                <>
                  <span className="font-semibold text-[#eab308]">
                    Người chơi ({players.length}):
                  </span>{" "}
                  {players.map((p) => p.playerName).join(", ")}
                </>
              )}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 rounded border border-slate-700 bg-[#0f1624] px-2 py-0.5 text-[11px] font-semibold text-amber-300">
              <Pencil className="h-3 w-3" /> Sửa tên
            </span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleSwitchTeamMode("team5")}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-bold transition ${
                teamMode === "team5"
                  ? "border-[#eab308] bg-[#eab308] text-slate-950"
                  : "border-slate-700 bg-[#0a0f18] text-slate-300 hover:border-[#eab308]/60"
              }`}
            >
              <Users className="h-4 w-4" /> Đi Team 5
            </button>
            <button
              type="button"
              onClick={() => handleSwitchTeamMode("versus")}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-bold transition ${
                teamMode === "versus"
                  ? "border-[#eab308] bg-[#eab308] text-slate-950"
                  : "border-slate-700 bg-[#0a0f18] text-slate-300 hover:border-[#eab308]/60"
              }`}
            >
              <Swords className="h-4 w-4" /> Đấm nhau (2 đội)
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="rounded-lg border border-sky-500/40 bg-sky-500/10 px-2.5 py-1 text-xs font-bold text-sky-300">
              XANH: {blueTeam.length}
            </span>
            <span className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-2.5 py-1 text-xs font-bold text-rose-300">
              ĐỎ: {redTeam.length}
            </span>
          </div>
        </div>

        {/* Player Tabs */}
        {teamMode === "team5" ? (
          <div className="flex flex-wrap gap-1.5">
            {players.length > 0
              ? players.map((p) => renderPlayerTab(p, false))
              : soloPlayer
              ? renderPlayerTab(soloPlayer, false)
              : null}
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-extrabold uppercase tracking-wider text-sky-400">
                Đội Xanh
              </span>
              {blueTeam.map((p) => renderPlayerTab(p, true))}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-1.5">
              {redTeam.map((p) => renderPlayerTab(p, true))}
              <span className="ml-1 text-xs font-extrabold uppercase tracking-wider text-rose-400">
                Đội Đỏ
              </span>
            </div>
          </div>
        )}
      </section>

      {/* Main 3 Columns (fills remaining 100dvh space cleanly) */}
      {activePlayer && (
        <section className="lg:flex-1 lg:min-h-0 grid grid-cols-1 gap-3 lg:grid-cols-3">
          {/* COLUMN 1: TRANG BỊ & BỔ TRỢ */}
          <div className="flex flex-col justify-between gap-1.5 rounded-xl border border-[#eab308]/35 bg-[#0f1624] p-2.5 lg:min-h-0">
            <div className="flex flex-col gap-1.5 lg:min-h-0">
              <div className="flex items-center justify-between border-b border-slate-800 pb-1">
                <span className="text-xs sm:text-sm font-extrabold tracking-wider text-[#eab308]">
                  TRANG BỊ NGẪU NHIÊN
                </span>
                <span className="text-xs sm:text-sm text-slate-300">
                  Giá trị:{" "}
                  <strong className="text-[#eab308]">
                    {activePlayer.bonusStats.totalGoldCost.toLocaleString("vi-VN")} Vàng
                  </strong>
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {activePlayer.items.map((item, idx) => {
                  const locked = activePlayer.locks.items[idx];
                  return (
                    <div
                      key={`${item.slug}-${idx}`}
                      title={formatStatLines(item.stats).join(" • ")}
                      className={`relative flex items-center gap-2 rounded-lg border bg-[#0a0f18] p-1.5 pr-11 transition ${
                        locked
                          ? "border-[#eab308] shadow-[0_0_8px_rgba(234,179,8,0.22)]"
                          : "border-slate-800"
                      }`}
                    >
                      <div className="relative shrink-0">
                        <EntityImage
                          src={item.imageUrl}
                          alt={item.name}
                          kind="item"
                          className="h-9 w-9 rounded-md border-[#eab308]/30"
                        />
                        {idx === 0 && (
                          <span className="absolute -bottom-1 -left-1 rounded bg-[#eab308] px-1 text-[9px] font-black text-slate-950">
                            GIÀY
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-white">
                          {item.name}
                        </div>
                        <div className="text-[11px] font-bold text-[#eab308]">
                          {item.price}g
                        </div>
                      </div>

                      <div className="absolute right-1 top-1">
                        <LockRerollPair
                          locked={locked}
                          onToggleLock={() => toggleItemLock(idx)}
                          onReroll={() => rerollItemSlotOnly(idx)}
                          label={`ô ${idx + 1}`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Combined Item Summary & Up to 3 Situational Substitutions */}
              {activePlayer.optimization ? (
                <div className="space-y-1.5">
                  <div className="rounded-lg border border-amber-400/35 bg-amber-500/10 px-2.5 py-1 text-[11px] leading-snug text-amber-100">
                    <span className="font-bold text-[#eab308]">
                      💡 Định hướng bộ đồ:{" "}
                    </span>
                    <span>{activePlayer.optimization.itemBuildSummary}</span>
                  </div>

                  {activePlayer.optimization.itemSubstitutions.length > 0 && (
                    <div className="rounded-lg border border-slate-800 bg-[#0a0f18] p-2 space-y-1.5">
                      <div className="text-xs font-extrabold tracking-wider text-sky-300">
                        ĐỀ XUẤT TRANG BỊ THAY THẾ (TỐI ĐA 3)
                      </div>
                      <div className="space-y-1.5">
                        {activePlayer.optimization.itemSubstitutions
                          .slice(0, 3)
                          .map((sub) => {
                            const itemObj = items.find(
                              (it) => it.slug === sub.itemSlug
                            );
                            return (
                              <div
                                key={`${sub.itemSlug}-${sub.replacesItemName}`}
                                className="flex items-center gap-2.5 rounded-lg border border-slate-800/80 bg-[#0f1624] px-3 py-2"
                              >
                                <EntityImage
                                  src={itemObj?.imageUrl}
                                  alt={sub.itemName}
                                  kind="item"
                                  className="h-9 w-9 shrink-0 rounded-md border-[#eab308]/40"
                                />
                                <div className="min-w-0">
                                  <div className="text-sm font-semibold leading-snug">
                                    <span className="text-[#eab308]">
                                      {sub.itemName}
                                    </span>{" "}
                                    <span className="text-sky-300">
                                      — Thay cho {sub.replacesItemName}
                                    </span>
                                  </div>
                                  <div className="text-xs leading-snug text-slate-300">
                                    {sub.condition}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-lg border border-slate-800/80 bg-[#0a0f18]/70 px-2.5 py-2 text-xs leading-snug text-slate-400">
                  Bấm <strong className="text-[#eab308]">✨ Tối ưu</strong> hoặc
                  bật <strong className="text-emerald-300">🎯 Random Bình Thường</strong>{" "}
                  để xem lý do lên đồ &amp; 3 món thay thế theo đội hình địch.
                </div>
              )}
            </div>

            {/* Summoner Spell */}
            <div
              className={`shrink-0 rounded-lg border bg-[#0a0f18] p-2 space-y-1 transition ${
                activePlayer.locks.spell
                  ? "border-[#eab308] shadow-[0_0_8px_rgba(234,179,8,0.22)]"
                  : "border-slate-800"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs sm:text-sm font-extrabold tracking-wider text-sky-300">
                    PHÉP BỔ TRỢ
                  </span>
                  {activePlayer.optimization?.spell && (
                    <ReasonBadge
                      title={`Phép bổ trợ: ${activePlayer.spell.name}`}
                      reason={activePlayer.optimization.spell.reason}
                      placement="bottom-left"
                    />
                  )}
                </div>
                <LockRerollPair
                  locked={activePlayer.locks.spell}
                  onToggleLock={() => toggleLock("spell")}
                  onReroll={rerollSpellOnly}
                  label="Phép bổ trợ"
                />
              </div>

              <div className="flex items-center gap-2.5">
                <img
                  src={activePlayer.spell.imageUrl}
                  alt={activePlayer.spell.name}
                  onError={(e) => {
                    if (e.currentTarget.src !== activePlayer.spell.fallbackImageUrl) {
                      e.currentTarget.src = activePlayer.spell.fallbackImageUrl;
                    }
                  }}
                  className="h-11 w-11 shrink-0 rounded-xl border border-[#eab308]/50 bg-slate-900 object-cover"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">
                      {activePlayer.spell.name}
                    </span>
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-amber-300">
                      {activePlayer.spell.cooldown}
                    </span>
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-300">
                    {activePlayer.spell.description}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* COLUMN 2: TƯỚNG & TỔNG CHỈ SỐ */}
          <div className="flex flex-col justify-between gap-1.5 rounded-xl border border-[#eab308]/35 bg-[#0f1624] p-2.5 lg:min-h-0 overflow-visible">
            <div className="space-y-1.5">
              <div
                className={`relative rounded-lg border bg-[#0a0f18] p-2 transition ${
                  activePlayer.locks.hero
                    ? "border-[#eab308] shadow-[0_0_8px_rgba(234,179,8,0.22)]"
                    : "border-slate-800"
                }`}
              >
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-xs sm:text-sm font-extrabold tracking-wider text-[#eab308]">
                    TƯỚNG
                  </span>
                  <LockRerollPair
                    locked={activePlayer.locks.hero}
                    onToggleLock={() => toggleLock("hero")}
                    onReroll={rerollHeroOnly}
                    label="Tướng"
                  />
                </div>

                <div className="flex items-center gap-3">
                  <EntityImage
                    src={activePlayer.hero.imageUrl}
                    alt={activePlayer.hero.name}
                    kind="hero"
                    className="h-16 w-16 rounded-xl border-2 border-[#eab308]/50"
                    iconClassName="h-7 w-7 text-[#eab308]"
                  />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <h2 className="truncate text-lg sm:text-xl font-extrabold text-white">
                      {activePlayer.hero.name}
                    </h2>
                    <p className="truncate text-xs text-slate-400">
                      {activePlayer.hero.title}
                    </p>
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {activePlayer.hero.roles.map((r) => (
                        <span
                          key={r}
                          className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] font-semibold text-sky-300"
                        >
                          {ROLE_VI[r] ?? r}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Lane Row (no lane explanation badge) */}
              <div
                className={`flex items-center justify-between rounded-lg border px-3 py-1 transition ${
                  activePlayer.locks.lane
                    ? "border-[#eab308] bg-[#eab308]/15"
                    : "border-[#eab308]/40 bg-[#eab308]/10"
                }`}
              >
                <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold tracking-wide text-[#eab308]">
                  <ActiveLaneIcon className="h-4 w-4 shrink-0" />
                  <span>ĐƯỜNG ĐI: {activePlayer.lane}</span>
                </div>
                <LockRerollPair
                  locked={activePlayer.locks.lane}
                  onToggleLock={() => toggleLock("lane")}
                  onReroll={rerollLaneOnly}
                  label="Đường đi"
                />
              </div>

              {/* Situational Summoner Spells (Max 2) */}
              {activePlayer.optimization && (
                <div className="rounded-lg border border-slate-800 bg-[#0a0f18] p-2 space-y-1.5">
                  <div className="text-xs font-extrabold tracking-wider text-sky-300">
                    PHÉP BỔ TRỢ ĐỀ XUẤT (TỐI ĐA 2)
                  </div>
                  {activePlayer.optimization.spell.alternatives.length === 0 ? (
                    <div className="text-xs leading-snug text-slate-300">
                      Đi Rừng bắt buộc dùng <strong className="text-[#eab308]">Trừng Trị</strong> — không đổi sang phép khác.
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {activePlayer.optimization.spell.alternatives
                        .slice(0, 2)
                        .map((alt, i) => {
                          const spObj = spellCatalog.find(
                            (sp) =>
                              sp.name.toLowerCase() ===
                              alt.pickName.toLowerCase()
                          );
                          return (
                            <div
                              key={i}
                              className="flex items-center gap-2.5 rounded-lg border border-slate-800/80 bg-[#0f1624] px-3 py-2"
                            >
                              {spObj && (
                                <img
                                  src={spObj.imageUrl}
                                  alt={spObj.name}
                                  onError={(e) => {
                                    if (
                                      e.currentTarget.src !==
                                      spObj.fallbackImageUrl
                                    ) {
                                      e.currentTarget.src =
                                        spObj.fallbackImageUrl;
                                    }
                                  }}
                                  className="h-9 w-9 shrink-0 rounded-md border border-[#eab308]/40 object-cover"
                                />
                              )}
                              <div className="min-w-0">
                                <div className="text-sm font-semibold text-[#eab308] leading-snug">
                                  {alt.pickName}
                                </div>
                                <div className="text-xs leading-snug text-slate-200">
                                  {alt.vsEnemy}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Compact Lv15 Stats */}
            <div className="relative rounded-lg border border-slate-800 bg-[#0a0f18] p-2 space-y-1.5 overflow-visible">
              <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                <span className="font-extrabold tracking-wider text-[#eab308]">
                  TỔNG CHỈ SỐ (LV15)
                </span>
                <div className="flex items-center gap-2 font-mono text-[11px] font-bold">
                  <span className="text-[#eab308]">
                    Giảm hồi chiêu: {cdrDisplay}
                  </span>
                  <span className="text-slate-600">|</span>
                  <span className="text-yellow-300">
                    Tốc đánh: {aspdDisplay}
                  </span>
                </div>
              </div>

              <div className="relative h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-400 to-[#eab308] transition-all"
                  style={{ width: `${Math.min(100, (cdrPct / 40) * 100)}%` }}
                />
                <div
                  className="absolute inset-y-0 right-0 w-0.5 bg-white"
                  title="Mốc 40%"
                />
              </div>

              <div className="grid grid-cols-2 gap-1.5 text-xs sm:text-sm">
                <StatRow
                  label="Máu tối đa"
                  value={`${activePlayer.lv15MaxStats.hp}`}
                  sub={`+${activePlayer.bonusStats.hp}`}
                  color="text-emerald-400"
                />
                <StatRow
                  label="Giáp"
                  value={`${activePlayer.lv15MaxStats.armor}`}
                  sub={`+${activePlayer.bonusStats.armor}`}
                  color="text-amber-300"
                />
                <StatRow
                  label="Công vật lý"
                  value={`${activePlayer.lv15MaxStats.ad}`}
                  sub={`+${activePlayer.bonusStats.ad}`}
                  color="text-orange-400"
                />
                <StatRow
                  label="Giáp phép"
                  value={`${activePlayer.lv15MaxStats.magicDef}`}
                  sub={`+${activePlayer.bonusStats.magicDef}`}
                  color="text-indigo-300"
                />
                <StatRow
                  label="Công phép"
                  value={`${activePlayer.lv15MaxStats.ap}`}
                  sub={`+${activePlayer.bonusStats.ap}`}
                  color="text-purple-400"
                />
                <StatRow
                  label="Tốc chạy"
                  value={`${activePlayer.lv15MaxStats.moveSpeed}`}
                  sub={`+${activePlayer.bonusStats.moveSpeed}`}
                  color="text-white"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStatsModalOpen(true)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-[#0f1624] py-1.5 text-xs sm:text-sm font-semibold text-slate-200 transition hover:border-sky-400"
                >
                  <BarChart3 className="h-4 w-4 text-sky-400" />
                  Xem thêm chỉ số
                </button>

                <button
                  type="button"
                  onClick={handleOptimizeStats}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#eab308]/50 bg-[#0f1624] px-3.5 py-1.5 text-xs sm:text-sm font-bold text-[#eab308] transition hover:bg-[#eab308]/15"
                >
                  <Wand2 className="h-4 w-4" />
                  Tối ưu
                </button>

                {/* Optimize Help (?) Popover */}
                <div
                  className="relative"
                  onMouseEnter={() => setOptimizeHelpOpen(true)}
                  onMouseLeave={() => setOptimizeHelpOpen(false)}
                >
                  <button
                    type="button"
                    onClick={() => setOptimizeHelpOpen((v) => !v)}
                    aria-label="Giải thích nút Tối ưu"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-600 bg-[#0f1624] text-slate-300 transition hover:border-[#eab308] hover:text-[#eab308]"
                  >
                    <HelpCircle className="h-4 w-4" />
                  </button>

                  {optimizeHelpOpen && (
                    <div className="absolute bottom-full right-0 mb-2 z-50 w-80 rounded-xl border border-[#eab308]/60 bg-[#0a0f18] p-3.5 text-xs text-slate-200 shadow-2xl space-y-2">
                      <div className="font-bold text-[#eab308]">
                        Nút &ldquo;Tối ưu&rdquo; làm gì?
                      </div>
                      <p className="leading-relaxed text-slate-300">
                        Tự động tối ưu toàn diện{" "}
                        <strong className="text-white">
                          Đường đi + Phép bổ trợ + Trang bị + Phù hiệu + Bảng ngọc
                        </strong>{" "}
                        chuẩn meta theo chất tướng (chỉ đổi các ô chưa khóa 🔒).
                      </p>
                      <div className="font-bold text-sky-300 pt-1">
                        Tiêu chí &amp; Gợi ý khắc chế:
                      </div>
                      <ol className="list-decimal pl-4 space-y-1 text-[11px] leading-relaxed text-slate-300">
                        <li>
                          <strong className="text-white">Trần chỉ số game:</strong>{" "}
                          Giữ Giảm hồi chiêu ≤ 40% và Tốc đánh ≤ 200% để tránh
                          lãng phí chỉ số dư thừa.
                        </li>
                        <li>
                          <strong className="text-white">Chuẩn vai trò &amp; Đường đi:</strong>{" "}
                          Đưa về đường meta nhất (nếu chưa khóa 🔒), bắt buộc
                          Trừng Trị + đồ Rừng khi Đi Rừng, đồ Phụ trợ khi Trợ Thủ.
                        </li>
                        <li>
                          <strong className="text-white">Huy hiệu 💡 Lý do:</strong>{" "}
                          Rê chuột hoặc bấm vào các nút <strong className="text-amber-300">💡 Lý do</strong>{" "}
                          sau khi tối ưu để xem giải thích và phương án đồ/phép
                          khắc chế theo đội hình địch.
                        </li>
                      </ol>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* COLUMN 3: PHÙ HIỆU & BẢNG NGỌC */}
          <div className="flex flex-col justify-between gap-2.5 rounded-xl border border-[#eab308]/35 bg-[#0f1624] p-3.5 lg:min-h-0">
            {/* Enchantments */}
            <div className="shrink-0 space-y-2">
              <div className="border-b border-slate-800 pb-1 text-xs sm:text-sm font-extrabold tracking-wider text-[#eab308]">
                PHÙ HIỆU
              </div>

              <div
                className={`rounded-lg border bg-[#0a0f18] p-2.5 space-y-1.5 transition ${
                  activePlayer.locks.mainEnchantment
                    ? "border-[#eab308]"
                    : "border-slate-800"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="truncate text-xs sm:text-sm text-slate-300">
                      Chính:{" "}
                      <strong className="text-[#eab308]">
                        {activePlayer.enchantments.mainRealm}
                      </strong>
                    </span>
                    {activePlayer.optimization?.enchantmentMainReason && (
                      <ReasonBadge
                        title={`Phù hiệu chính: ${activePlayer.enchantments.mainRealm}`}
                        reason={activePlayer.optimization.enchantmentMainReason}
                        placement="top-right"
                      />
                    )}
                  </div>
                  <LockRerollPair
                    locked={activePlayer.locks.mainEnchantment}
                    onToggleLock={() => toggleLock("mainEnchantment")}
                    onReroll={rerollMainEnchantmentOnly}
                    label="Phù hiệu nhánh chính"
                  />
                </div>

                <div className="flex items-center justify-between px-2">
                  {activePlayer.enchantments.mainSlots.map((slot, idx) => {
                    const isMain = idx === 2;
                    return (
                      <div key={slot.id} className="contents">
                        <div className="flex w-24 flex-col items-center gap-0.5 text-center">
                          <EntityImage
                            src={slot.imageUrl}
                            alt={slot.name}
                            kind="enchantment"
                            className={
                              isMain
                                ? "h-11 w-11 rounded-full border-2 border-[#eab308] shadow-[0_0_8px_rgba(234,179,8,0.35)]"
                                : "h-8 w-8 rounded-full border border-[#eab308]/60"
                            }
                          />
                          <span
                            className={`truncate max-w-[92px] text-[11px] sm:text-xs ${
                              isMain
                                ? "font-bold text-[#eab308]"
                                : "text-slate-300"
                            }`}
                          >
                            {slot.name}
                          </span>
                        </div>
                        {idx < 2 && (
                          <div className="h-0.5 flex-1 bg-[#eab308]/70 -mt-4" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div
                className={`rounded-lg border bg-[#0a0f18] p-2.5 space-y-1.5 transition ${
                  activePlayer.locks.subEnchantment
                    ? "border-[#eab308]"
                    : "border-slate-800"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="truncate text-xs sm:text-sm text-slate-300">
                      2 Nhánh phụ:{" "}
                      <strong className="text-sky-300">
                        {activePlayer.enchantments.subRealm}
                      </strong>
                    </span>
                    {activePlayer.optimization?.enchantmentSubReason && (
                      <ReasonBadge
                        title={`Phù hiệu phụ: ${activePlayer.enchantments.subRealm}`}
                        reason={activePlayer.optimization.enchantmentSubReason}
                        placement="top-right"
                      />
                    )}
                  </div>
                  <LockRerollPair
                    locked={activePlayer.locks.subEnchantment}
                    onToggleLock={() => toggleLock("subEnchantment")}
                    onReroll={rerollSubEnchantmentOnly}
                    label="Phù hiệu nhánh phụ"
                  />
                </div>

                <div className="flex items-center justify-center gap-4 px-4">
                  {activePlayer.enchantments.subSlots.map((slot, idx) => (
                    <div key={`${slot.id}-${idx}`} className="contents">
                      <div className="flex w-28 flex-col items-center gap-0.5 text-center">
                        <EntityImage
                          src={slot.imageUrl}
                          alt={slot.name}
                          kind="enchantment"
                          className="h-8 w-8 rounded-full border border-sky-400/60"
                        />
                        <span className="truncate max-w-[110px] text-[11px] sm:text-xs font-medium text-white">
                          {slot.name}
                        </span>
                      </div>
                      {idx === 0 && (
                        <div className="h-0.5 w-10 bg-[#eab308]/60 -mt-4" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Arcana 30 Stones — Adaptive Density + Per-Color & 30-Stone Totals */}
            <div className="flex-1 min-h-0 flex flex-col rounded-lg border border-slate-800 bg-[#0a0f18] p-2.5 gap-2">
              <div className="shrink-0 flex flex-wrap items-center justify-between gap-1.5">
                <span className="text-xs sm:text-sm font-extrabold tracking-wider text-sky-300">
                  BẢNG NGỌC (30 VIÊN)
                </span>
                <div className="flex items-center gap-1 text-xs">
                  {(
                    [
                      ["single", "1 loại"],
                      ["cluster", "Theo cụm"],
                      ["individual", "Lẻ từng viên"],
                    ] as const
                  ).map(([modeKey, label]) => (
                    <button
                      key={modeKey}
                      type="button"
                      onClick={() => handleChangeArcanaMode(modeKey)}
                      className={`rounded border px-2 py-0.5 font-semibold transition ${
                        arcanaMode === modeKey
                          ? "border-[#eab308] bg-[#eab308] text-slate-950"
                          : "border-slate-700 bg-slate-900 text-slate-300 hover:border-[#eab308]/50"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 min-h-0 grid grid-cols-3 gap-2">
                <ArcanaColumnCard
                  title="Đỏ 10v"
                  accent="text-rose-400 border-rose-500/30"
                  block={activePlayer.arcana.red}
                  locked={activePlayer.locks.arcanaRed}
                  onToggleLock={() => toggleLock("arcanaRed")}
                  onReroll={() => rerollArcanaColorOnly("Đỏ")}
                  reason={activePlayer.optimization?.arcanaRedReason}
                  reasonPlacement="bottom-left"
                />
                <ArcanaColumnCard
                  title="Tím 10v"
                  accent="text-purple-300 border-purple-500/30"
                  block={activePlayer.arcana.purple}
                  locked={activePlayer.locks.arcanaPurple}
                  onToggleLock={() => toggleLock("arcanaPurple")}
                  onReroll={() => rerollArcanaColorOnly("Tím")}
                  reason={activePlayer.optimization?.arcanaPurpleReason}
                  reasonPlacement="bottom-right"
                />
                <ArcanaColumnCard
                  title="Lục 10v"
                  accent="text-emerald-400 border-emerald-500/30"
                  block={activePlayer.arcana.green}
                  locked={activePlayer.locks.arcanaGreen}
                  onToggleLock={() => toggleLock("arcanaGreen")}
                  onReroll={() => rerollArcanaColorOnly("Xanh")}
                  reason={activePlayer.optimization?.arcanaGreenReason}
                  reasonPlacement="bottom-right"
                />
              </div>

              {/* Combined 30-Stone Summary Bar */}
              <div className="shrink-0 rounded-md border border-slate-800 bg-[#0f1624] px-2.5 py-1.5 text-[11px] leading-snug">
                <span className="font-bold text-[#eab308] mr-1.5">
                  Tổng bảng ngọc (30v):
                </span>
                <span className="text-emerald-300">
                  {fullArcanaLines.length > 0
                    ? fullArcanaLines.join(" • ")
                    : "Chưa có chỉ số"}
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Bottom Action Bar */}
      <footer className="shrink-0 flex justify-center pt-0.5">
        <button
          type="button"
          onClick={handleRollSelected}
          className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-[#eab308] to-yellow-400 px-9 py-2.5 text-sm sm:text-base font-black tracking-wide text-slate-950 shadow-[0_0_24px_rgba(234,179,8,0.45)] transition hover:scale-[1.02] hover:shadow-[0_0_32px_rgba(234,179,8,0.65)] active:scale-[0.99]"
        >
          <Dices className="h-5 w-5" />
          <span>
            {selectedIds.size > 0
              ? `🎲 QUAY NGƯỜI ĐƯỢC CHỌN (${selectedIds.size}) 🎲`
              : "🎲 QUAY NGẪU NHIÊN TOÀN BỘ 🎲"}
          </span>
        </button>
      </footer>

      {/* Player Names & Team Assignment Modal */}
      {playerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border border-[#eab308]/50 bg-[#0a0f18] p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <div className="text-sm sm:text-base font-bold text-[#eab308]">
                  {modalTeamMode === "team5"
                    ? "Danh sách người chơi (Đi Team 5)"
                    : "Chỉnh sửa & Chia 2 Đội (Đấm nhau)"}
                </div>
                <div className="text-xs text-slate-400">
                  {modalTeamMode === "team5"
                    ? "Nhập tên người chơi trong đội (nếu > 5 người sẽ tự động chia sang 2 đội)."
                    : "Bấm Áp dụng để giữ nguyên Tướng/Đồ đã quay; chỉ người chơi mới thêm mới quay mặc định."}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPlayerModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Quick Comma-Separated Input */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Nhập nhanh danh sách tên (cách nhau bởi dấu phẩy):</span>
                <button
                  type="button"
                  onClick={() => handleQuickNamesChange("")}
                  className="text-[11px] font-semibold text-rose-300 hover:text-rose-200"
                >
                  Xóa hết tên
                </button>
              </div>
              <input
                type="text"
                value={quickNamesDraft}
                onChange={(e) => handleQuickNamesChange(e.target.value)}
                placeholder="Để trống để tự động tạo Người chơi 1, hoặc nhập > 5 tên để chia 2 đội..."
                className="w-full rounded-lg border border-slate-700 bg-[#0f1624] px-3 py-1.5 text-sm text-white placeholder:text-slate-500 focus:border-[#eab308] focus:outline-none"
              />
            </div>

            {modalTeamMode === "team5" ? (
              <div className="space-y-2.5">
                {team5Draft.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-slate-700 bg-[#0f1624] p-4 text-center text-xs text-slate-400">
                    Danh sách đang trống — bấm{" "}
                    <strong className="text-[#eab308]">Áp dụng</strong> để tự
                    động tạo mặc định <strong className="text-white">Người chơi 1</strong>.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {team5Draft.map((slot, idx) => (
                      <div key={slot.id ?? `new-${idx}`} className="flex items-center gap-2">
                        <span className="w-6 text-center font-mono text-xs font-bold text-slate-400">
                          #{idx + 1}
                        </span>
                        <input
                          type="text"
                          value={slot.name}
                          onChange={(e) => {
                            const next = team5Draft.map((item, i) =>
                              i === idx ? { ...item, name: e.target.value } : item
                            );
                            setTeam5Draft(next);
                            setQuickNamesDraft(
                              next.map((s) => s.name).filter(Boolean).join(", ")
                            );
                          }}
                          placeholder={`Người chơi ${idx + 1}`}
                          className="flex-1 rounded-lg border border-slate-700 bg-[#0f1624] px-3 py-1.5 text-sm text-white focus:border-[#eab308] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = team5Draft.filter((_, i) => i !== idx);
                            setTeam5Draft(next);
                            setQuickNamesDraft(
                              next.map((s) => s.name).filter(Boolean).join(", ")
                            );
                          }}
                          className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
                          title="Xóa người chơi"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleAddTeam5Player}
                  className="rounded-lg border border-dashed border-[#eab308]/50 bg-[#0f1624] px-3 py-1.5 text-xs font-semibold text-[#eab308] hover:bg-[#eab308]/10"
                >
                  + Thêm người chơi ({team5Draft.length}
                  {team5Draft.length === 5 ? " — Thêm nữa sẽ chia 2 đội" : ""})
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleShuffleTeamsInDraft}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#eab308]/50 bg-[#0f1624] px-3 py-1.5 text-xs font-bold text-[#eab308] hover:bg-[#eab308]/15"
                  >
                    <Shuffle className="h-3.5 w-3.5" />
                    Xáo trộn ngẫu nhiên 2 đội
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {/* Blue Team Column */}
                  <div className="rounded-xl border border-sky-500/60 bg-sky-500/5 p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold tracking-wider text-sky-300">
                        ĐỘI XANH ({blueDraft.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const next = [
                            ...blueDraft,
                            { id: null, name: `Xanh ${blueDraft.length + 1}` },
                          ];
                          setBlueDraft(next);
                          setQuickNamesDraft(
                            [...next, ...redDraft]
                              .map((s) => s.name)
                              .filter(Boolean)
                              .join(", ")
                          );
                        }}
                        className="rounded border border-sky-500/40 bg-sky-500/10 px-2 py-0.5 text-[11px] font-semibold text-sky-200 hover:bg-sky-500/20"
                      >
                        + Thêm
                      </button>
                    </div>
                    <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                      {blueDraft.map((slot, idx) => (
                        <div key={slot.id ?? `b-${idx}`} className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={slot.name}
                            onChange={(e) => {
                              const next = blueDraft.map((item, i) =>
                                i === idx ? { ...item, name: e.target.value } : item
                              );
                              setBlueDraft(next);
                              setQuickNamesDraft(
                                [...next, ...redDraft]
                                  .map((s) => s.name)
                                  .filter(Boolean)
                                  .join(", ")
                              );
                            }}
                            className="min-w-0 flex-1 rounded border border-slate-700 bg-[#0a0f18] px-2.5 py-1 text-xs text-white focus:border-sky-400 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const moved = blueDraft[idx];
                              const nextBlue = blueDraft.filter((_, i) => i !== idx);
                              const nextRed = [...redDraft, moved];
                              setBlueDraft(nextBlue);
                              setRedDraft(nextRed);
                            }}
                            title="Chuyển sang Đội Đỏ"
                            className="rounded border border-rose-500/40 bg-rose-500/10 px-1.5 py-1 text-[10px] font-bold text-rose-300 hover:bg-rose-500/20"
                          >
                            → Đỏ
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const next = blueDraft.filter((_, i) => i !== idx);
                              setBlueDraft(next);
                              setQuickNamesDraft(
                                [...next, ...redDraft]
                                  .map((s) => s.name)
                                  .filter(Boolean)
                                  .join(", ")
                              );
                            }}
                            className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-rose-300"
                            title="Xóa"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Red Team Column */}
                  <div className="rounded-xl border border-rose-500/60 bg-rose-500/5 p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold tracking-wider text-rose-300">
                        ĐỘI ĐỎ ({redDraft.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const next = [
                            ...redDraft,
                            { id: null, name: `Đỏ ${redDraft.length + 1}` },
                          ];
                          setRedDraft(next);
                          setQuickNamesDraft(
                            [...blueDraft, ...next]
                              .map((s) => s.name)
                              .filter(Boolean)
                              .join(", ")
                          );
                        }}
                        className="rounded border border-rose-500/40 bg-rose-500/10 px-2 py-0.5 text-[11px] font-semibold text-rose-200 hover:bg-rose-500/20"
                      >
                        + Thêm
                      </button>
                    </div>
                    <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                      {redDraft.map((slot, idx) => (
                        <div key={slot.id ?? `r-${idx}`} className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={slot.name}
                            onChange={(e) => {
                              const next = redDraft.map((item, i) =>
                                i === idx ? { ...item, name: e.target.value } : item
                              );
                              setRedDraft(next);
                              setQuickNamesDraft(
                                [...blueDraft, ...next]
                                  .map((s) => s.name)
                                  .filter(Boolean)
                                  .join(", ")
                              );
                            }}
                            className="min-w-0 flex-1 rounded border border-slate-700 bg-[#0a0f18] px-2.5 py-1 text-xs text-white focus:border-rose-400 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const moved = redDraft[idx];
                              const nextRed = redDraft.filter((_, i) => i !== idx);
                              const nextBlue = [...blueDraft, moved];
                              setRedDraft(nextRed);
                              setBlueDraft(nextBlue);
                            }}
                            title="Chuyển sang Đội Xanh"
                            className="rounded border border-sky-500/40 bg-sky-500/10 px-1.5 py-1 text-[10px] font-bold text-sky-300 hover:bg-sky-500/20"
                          >
                            ← Xanh
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const next = redDraft.filter((_, i) => i !== idx);
                              setRedDraft(next);
                              setQuickNamesDraft(
                                [...blueDraft, ...next]
                                  .map((s) => s.name)
                                  .filter(Boolean)
                                  .join(", ")
                              );
                            }}
                            className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-rose-300"
                            title="Xóa"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 border-t border-slate-800 pt-3">
              <button
                type="button"
                onClick={() => setPlayerModalOpen(false)}
                className="rounded-lg border border-slate-700 bg-[#0f1624] px-4 py-1.5 text-xs font-semibold text-slate-300 hover:border-slate-500"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleSavePlayerModal}
                className="rounded-lg bg-[#eab308] px-4 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-300"
              >
                Áp dụng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Expandable Full Lv15 Stats Modal (Standalone boxes, ASPD/CDR caps) */}
      {statsModalOpen && activePlayer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border border-[#eab308]/50 bg-[#0a0f18] p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <div className="text-sm font-bold text-[#eab308]">
                  CHI TIẾT CHỈ SỐ LV15 — {activePlayer.hero.name}
                </div>
                <div className="text-xs text-slate-400">
                  Bao gồm chỉ số gốc Lv15 + 6 Trang bị + 30 Ngọc
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStatsModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs sm:text-sm">
              <StatRow
                label="Máu tối đa"
                value={`${activePlayer.lv15MaxStats.hp}`}
                sub={`+${activePlayer.bonusStats.hp}`}
                color="text-emerald-400"
              />
              <StatRow
                label="Năng lượng"
                value={`${activePlayer.lv15MaxStats.mana}`}
                color="text-sky-400"
              />
              <StatRow
                label="Công vật lý"
                value={`${activePlayer.lv15MaxStats.ad}`}
                sub={`+${activePlayer.bonusStats.ad}`}
                color="text-orange-400"
              />
              <StatRow
                label="Công phép"
                value={`${activePlayer.lv15MaxStats.ap}`}
                sub={`+${activePlayer.bonusStats.ap}`}
                color="text-purple-400"
              />
              <StatRow
                label="Giáp"
                value={`${activePlayer.lv15MaxStats.armor}`}
                sub={`+${activePlayer.bonusStats.armor}`}
                color="text-amber-300"
              />
              <StatRow
                label="Giáp phép"
                value={`${activePlayer.lv15MaxStats.magicDef}`}
                sub={`+${activePlayer.bonusStats.magicDef}`}
                color="text-indigo-300"
              />
              <StatRow
                label="Tốc đánh"
                value={aspdDisplay}
                color="text-yellow-300"
              />
              <StatRow
                label="Tỷ lệ chí mạng"
                value={`${activePlayer.lv15MaxStats.critChancePct}%`}
                color="text-rose-400"
              />
              <StatRow
                label="Giảm hồi chiêu"
                value={cdrDisplay}
                color="text-cyan-400"
              />
              <StatRow
                label="Tốc chạy"
                value={`${activePlayer.lv15MaxStats.moveSpeed}`}
                sub={`+${activePlayer.bonusStats.moveSpeed}`}
                color="text-white"
              />
              <StatRow
                label="Xuyên giáp"
                value={`${activePlayer.lv15MaxStats.armorPierce}`}
                color="text-amber-200"
              />
              <StatRow
                label="Xuyên phép"
                value={`${activePlayer.lv15MaxStats.magicPierce}`}
                color="text-violet-300"
              />
              <StatRow
                label="Hút máu"
                value={`${activePlayer.lv15MaxStats.lifeStealPct}%`}
                color="text-rose-300"
              />
              <StatRow
                label="Hút máu phép"
                value={`${activePlayer.lv15MaxStats.magicLifeStealPct}%`}
                color="text-fuchsia-300"
              />
              <StatRow
                label="Hồi máu (5s)"
                value={`+${activePlayer.lv15MaxStats.hpRegen5s}`}
                color="text-emerald-300"
              />
              <StatRow
                label="Hồi mana (5s)"
                value={`+${activePlayer.lv15MaxStats.manaRegen5s}`}
                color="text-teal-300"
              />
              <StatRow
                label="Tổng vàng 6 món"
                value={`${activePlayer.bonusStats.totalGoldCost.toLocaleString("vi-VN")}g`}
                color="text-[#eab308]"
              />
            </div>
          </div>
        </div>
      )}

      {/* History Drawer */}
      {historyOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
          <div className="flex h-full w-full max-w-lg flex-col border-l border-[#eab308]/40 bg-[#0a0f18] p-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-base font-bold text-[#eab308]">
                <History className="h-5 w-5" />
                <span>Lịch sử 20 lượt quay gần nhất</span>
              </div>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1">
              {history.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-[#0f1624] p-6 text-center text-sm text-slate-400">
                  Chưa có lượt quay nào được lưu. Bấm nút quay bên dưới để lưu lịch sử!
                </div>
              ) : (
                history.map((entry) => {
                  const p =
                    entry.players.find((x) => x.id === entry.activePlayerId) ??
                    entry.players[0];
                  if (!p) return null;

                  return (
                    <div
                      key={entry.id}
                      className="rounded-xl border border-slate-800 bg-[#0f1624] p-3.5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>
                          {new Date(entry.createdAt).toLocaleString("vi-VN")}
                        </span>
                        <span className="font-mono font-bold text-[#eab308]">
                          {entry.seed}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="font-bold text-white">
                          {p.playerName} •{" "}
                          <span className="text-[#eab308]">{p.hero.name}</span>
                        </div>
                        <div className="text-[11px] text-sky-300">
                          {p.lane} • {p.spell.name}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {p.items.map((item, idx) => (
                          <EntityImage
                            key={`${item.slug}-${idx}`}
                            src={item.imageUrl}
                            alt={item.name}
                            kind="item"
                            className="h-8 w-8 rounded-md"
                          />
                        ))}
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleReloadHistory(entry)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#eab308] px-2.5 py-1 text-[11px] font-bold text-slate-950 hover:bg-amber-300"
                        >
                          <RotateCcw className="h-3 w-3" /> Nạp lại
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyHistory(entry)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#0a0f18] px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-[#eab308]"
                        >
                          {copiedId === entry.id ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-400" /> Đã chép
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" /> Sao chép
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteHistory(entry.id)}
                          className="ml-auto inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-[11px] font-semibold text-rose-300 hover:bg-rose-500/20"
                        >
                          <Trash2 className="h-3 w-3" /> Xóa
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function LockRerollPair({
  locked,
  onToggleLock,
  onReroll,
  label,
}: {
  locked: boolean;
  onToggleLock: () => void;
  onReroll: () => void;
  label: string;
}) {
  return (
    <div className="inline-flex shrink-0 items-center gap-1">
      <button
        type="button"
        onClick={onToggleLock}
        title={locked ? `Mở khóa ${label}` : `Khóa ${label}`}
        aria-label={locked ? `Mở khóa ${label}` : `Khóa ${label}`}
        className={`rounded border p-1 transition ${
          locked
            ? "border-[#eab308] bg-[#eab308] text-slate-950"
            : "border-slate-700 bg-[#0f1624] text-slate-400 hover:border-[#eab308]/60 hover:text-[#eab308]"
        }`}
      >
        {locked ? (
          <Lock className="h-3 w-3" />
        ) : (
          <LockOpen className="h-3 w-3" />
        )}
      </button>
      <button
        type="button"
        onClick={onReroll}
        title={`Quay lại ${label}`}
        aria-label={`Quay lại ${label}`}
        className="rounded border border-slate-700 bg-[#0f1624] p-1 text-[#eab308] transition hover:border-[#eab308] hover:bg-[#eab308]/15"
      >
        <Dices className="h-3 w-3" />
      </button>
    </div>
  );
}

function StatRow({
  label,
  value,
  sub,
  color,
}: {
  label: string;
  value: string;
  sub?: string;
  color: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-md border border-slate-800/80 bg-[#0f1624] px-2.5 py-1.5">
      <span className="truncate text-[11px] sm:text-xs text-slate-400">
        {label}
      </span>
      <span className="ml-1.5 shrink-0 font-mono text-xs sm:text-sm font-bold">
        <span className={color}>{value}</span>
        {sub && (
          <span className="ml-1 text-[10px] text-slate-400">({sub})</span>
        )}
      </span>
    </div>
  );
}

function ArcanaColumnCard({
  title,
  accent,
  block,
  locked,
  onToggleLock,
  onReroll,
  reason,
  reasonPlacement = "bottom-right",
}: {
  title: string;
  accent: string;
  block: ArcanaColorSetup;
  locked: boolean;
  onToggleLock: () => void;
  onReroll: () => void;
  reason?: string;
  reasonPlacement?: ReasonBadgePlacement;
}) {
  const shortArcanaName = (name: string) =>
    name.replace(/^(Đỏ|Tím|Xanh)\s+III\s+/i, "");

  const colorTotalLines = useMemo(
    () => formatStatLines(sumColorStats(block.groups)),
    [block.groups]
  );

  const isDense = block.groups.length >= 3;

  return (
    <div
      className={`flex flex-col justify-between rounded-lg border bg-[#0f1624] p-2 transition lg:min-h-0 overflow-visible ${
        locked ? "border-[#eab308]" : accent
      }`}
    >
      <div className="shrink-0 flex items-center justify-between gap-1 border-b border-slate-800 pb-1">
        <div className="flex items-center gap-1 min-w-0">
          <span className={`truncate text-xs font-extrabold ${accent.split(" ")[0]}`}>
            {title}
          </span>
          {reason && (
            <ReasonBadge
              title={`Bảng ngọc ${title}`}
              reason={reason}
              placement={reasonPlacement}
              compact
            />
          )}
        </div>
        <LockRerollPair
          locked={locked}
          onToggleLock={onToggleLock}
          onReroll={onReroll}
          label={`ngọc ${title}`}
        />
      </div>

      {/* Adaptive Density: spacious blocks for 1-2 groups, compact wrapping tags for >=3 groups */}
      <div className="my-1.5 flex-1 min-h-0 overflow-hidden">
        {isDense ? (
          <div className="flex flex-wrap gap-1 content-start">
            {block.groups.map(({ arcana, count }) => {
              const statText = formatStatLines(arcana.stats).join(" • ");
              return (
                <span
                  key={arcana.slug}
                  title={`${arcana.name}: ${statText}`}
                  className="inline-flex items-center gap-1 rounded border border-slate-800 bg-[#0a0f18] px-1.5 py-0.5 text-[10px] leading-tight text-white"
                >
                  <strong className="text-[#eab308]">×{count}</strong>
                  <span className="truncate max-w-[95px]">
                    {shortArcanaName(arcana.name)}
                  </span>
                </span>
              );
            })}
          </div>
        ) : (
          <div className="space-y-1.5">
            {block.groups.map(({ arcana, count }) => {
              const statText = formatStatLines(arcana.stats).join(" • ");
              return (
                <div
                  key={arcana.slug}
                  className="rounded-md border border-slate-800/80 bg-[#0a0f18] px-2 py-1.5 text-xs leading-snug"
                >
                  <div className="font-semibold text-white">
                    <span className="font-bold text-[#eab308]">×{count}</span>{" "}
                    {shortArcanaName(arcana.name)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    {statText}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Per-Color Total Stats Footer */}
      <div className="shrink-0 border-t border-slate-800/90 pt-1 text-[10px] leading-tight text-emerald-300">
        {colorTotalLines.length > 0 ? colorTotalLines.join(" • ") : "-"}
      </div>
    </div>
  );
}

type ReasonBadgePlacement =
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right";

function ReasonBadge({
  title,
  reason,
  swapNote,
  alternatives,
  placement = "top-left",
  compact = false,
}: {
  title: string;
  reason: string;
  swapNote?: string;
  alternatives?: { vsEnemy: string; pickName: string }[];
  placement?: ReasonBadgePlacement;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);

  const posClass =
    placement === "top-left"
      ? "top-full left-0 mt-1.5"
      : placement === "top-right"
        ? "top-full right-0 mt-1.5"
        : placement === "bottom-left"
          ? "bottom-full left-0 mb-1.5"
          : "bottom-full right-0 mb-1.5";

  return (
    <div
      className="relative inline-flex shrink-0"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        title={reason}
        aria-label={`Lý do tối ưu: ${title}`}
        className={`inline-flex items-center gap-0.5 rounded border border-amber-400/45 bg-amber-500/15 font-semibold text-amber-300 hover:bg-amber-500/25 transition cursor-pointer ${
          compact ? "px-1 py-0.5 text-[9px]" : "px-1.5 py-0.5 text-[10px]"
        }`}
      >
        <Lightbulb className="h-2.5 w-2.5 shrink-0 text-amber-300" />
        {!compact && <span>Lý do</span>}
      </button>

      {open && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`absolute ${posClass} z-50 w-72 rounded-xl border border-[#eab308]/60 bg-[#0a0f18] p-3 text-left text-[11px] leading-relaxed text-slate-200 shadow-2xl space-y-1.5`}
        >
          <div className="flex items-center gap-1.5 font-bold text-[#eab308]">
            <Lightbulb className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{title}</span>
          </div>
          <p className="text-slate-200">{reason}</p>
          {swapNote && (
            <div className="rounded-md border border-sky-500/35 bg-sky-500/10 px-2 py-1.5 text-[10px] text-sky-200">
              {swapNote}
            </div>
          )}
          {alternatives && alternatives.length > 0 && (
            <div className="rounded-md border border-sky-500/35 bg-sky-500/10 px-2 py-1.5 space-y-1">
              <div className="text-[10px] font-bold text-sky-300">
                🔄 Đề xuất thay thế theo đội hình địch:
              </div>
              <ul className="space-y-0.5 text-[10px] text-slate-200">
                {alternatives.map((alt, i) => (
                  <li key={i}>
                    • <strong className="text-white">{alt.pickName}</strong>:{" "}
                    {alt.vsEnemy}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
