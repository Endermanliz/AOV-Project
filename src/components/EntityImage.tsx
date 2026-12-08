"use client";

import { useState } from "react";
import { Gem, Shield, Sparkles, Swords } from "lucide-react";

type FallbackKind = "hero" | "item" | "arcana" | "enchantment";

interface EntityImageProps {
  src?: string;
  alt: string;
  kind: FallbackKind;
  className?: string;
  iconClassName?: string;
}

const FALLBACK_ICON = {
  hero: Swords,
  item: Shield,
  arcana: Gem,
  enchantment: Sparkles,
};

/**
 * Renders an entity icon/avatar with graceful fallback to a Lucide icon
 * if imageUrl is missing or fails to load from an external CDN.
 */
export function EntityImage({
  src,
  alt,
  kind,
  className = "h-11 w-11 rounded-lg",
  iconClassName = "h-5 w-5 text-aov-gold",
}: EntityImageProps) {
  const [failed, setFailed] = useState(false);
  const Icon = FALLBACK_ICON[kind];

  if (!src || failed) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center border border-aov-border bg-aov-bg ${className}`}
        title={alt}
      >
        <Icon className={iconClassName} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`shrink-0 border border-aov-border bg-aov-bg object-cover ${className}`}
    />
  );
}
