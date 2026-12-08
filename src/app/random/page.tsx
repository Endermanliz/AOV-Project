import {
  SEED_ARCANA,
  SEED_ENCHANTMENTS,
  SEED_HEROES,
  SEED_ITEMS,
  SEED_SPELLS,
} from "@/data/seed-data";
import { resolveEnchantmentDetails } from "@/lib/enchantment-details";
import { RandomizerHub } from "@/components/RandomizerHub";

export default function RandomPage() {
  const enchantments = SEED_ENCHANTMENTS.map((e) => {
    const resolved = resolveEnchantmentDetails(e.name, e.effect, e.cooldown);
    return { ...e, effect: resolved.effect, cooldown: resolved.cooldown };
  });

  return (
    <RandomizerHub
      heroes={SEED_HEROES}
      items={SEED_ITEMS}
      arcana={SEED_ARCANA}
      enchantments={enchantments}
      spells={SEED_SPELLS}
    />
  );
}
