"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calculator,
  Database,
  Dices,
  Flame,
  Gem,
  Home,
  Menu,
  PanelLeftClose,
  Shield,
  Sparkles,
  Swords,
  X,
  Zap,
} from "lucide-react";

const DATA_LINKS = [
  { href: "/", label: "Trang chủ", icon: Home },
  { href: "/heroes", label: "Tướng & Kỹ năng", icon: Swords },
  { href: "/items", label: "Trang bị", icon: Shield },
  { href: "/arcana", label: "Bảng ngọc", icon: Gem },
  { href: "/enchantments", label: "Phù hiệu", icon: Sparkles },
  { href: "/spells", label: "Phép bổ trợ", icon: Zap },
];

const TOOL_LINKS = [
  { href: "/simulator", label: "Bộ tính chỉ số", icon: Calculator },
  { href: "/random", label: "Random Toàn Bộ", icon: Dices },
  { href: "/admin", label: "Patch & Admin", icon: Database },
];

interface SidebarProps {
  patchVersion: string;
  desktopOpen?: boolean;
  onToggleDesktop?: () => void;
  overlayOnDesktop?: boolean;
}

export function Sidebar({
  patchVersion,
  desktopOpen = true,
  onToggleDesktop,
  overlayOnDesktop = false,
}: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const closeAll = () => {
    setMobileOpen(false);
    if (overlayOnDesktop && desktopOpen && onToggleDesktop) {
      onToggleDesktop();
    }
  };

  return (
    <>
      {/* Mobile Header */}
      <div className="fixed top-0 left-0 right-0 z-40 flex h-14 items-center border-b border-aov-border bg-aov-bg/95 px-4 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Mở menu"
          className="rounded-lg p-2 text-slate-300 hover:bg-aov-surface hover:text-white"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="ml-3 flex items-center gap-2">
          <Flame className="h-5 w-5 text-aov-gold" />
          <span className="text-sm font-bold tracking-wide text-white uppercase">
            AOV <span className="text-aov-gold">Meta Hub</span>
          </span>
        </div>
      </div>

      {/* Overlay (mobile always when open, desktop when overlayOnDesktop & open) */}
      {(mobileOpen || (overlayOnDesktop && desktopOpen)) && (
        <div
          className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-sm ${
            mobileOpen ? "block" : "hidden lg:block"
          }`}
          onClick={closeAll}
        />
      )}

      {/* Sidebar aside */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[250px] transform border-r border-aov-border bg-aov-bg transition-transform duration-300 ease-in-out ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } ${desktopOpen ? "lg:translate-x-0" : "lg:-translate-x-full"}`}
      >
        <div className="flex h-full flex-col">
          {/* Logo & Patch */}
          <div className="relative flex h-24 flex-col justify-center border-b border-aov-border px-6">
            <Link href="/" className="flex items-center gap-3" onClick={closeAll}>
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-aov-gold to-amber-600 text-slate-950 shadow-lg shadow-aov-gold/20">
                <Flame className="h-6 w-6" />
              </div>
              <div>
                <div className="text-sm font-black tracking-tight text-white uppercase leading-tight">
                  Liên Quân <br />
                  <span className="text-aov-gold">Meta Hub</span>
                </div>
                <div className="mt-1 inline-flex rounded-md bg-aov-gold/10 px-1.5 py-0.5 text-[10px] font-bold text-aov-gold border border-aov-gold/20">
                  Patch {patchVersion}
                </div>
              </div>
            </Link>

            {/* Mobile Close */}
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-aov-surface hover:text-white lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Desktop Collapse */}
            {onToggleDesktop && (
              <button
                type="button"
                onClick={onToggleDesktop}
                title="Thu gọn Sidebar"
                aria-label="Thu gọn Sidebar"
                className="hidden lg:inline-flex absolute right-3 top-3 rounded-lg p-1.5 text-slate-400 hover:bg-aov-surface hover:text-white"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Nav Links */}
          <nav className="flex-1 overflow-y-auto p-4 py-6 space-y-6">
            <div className="space-y-1.5">
              <div className="px-4 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                BÁCH KHOA LIÊN QUÂN
              </div>
              {DATA_LINKS.map(({ href, label, icon: Icon }) => {
                const active = pathname === href || (href !== "/" && pathname.startsWith(href));
                const isItems = href === "/items";
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={closeAll}
                    className={`group flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
                      active
                        ? "bg-aov-gold text-slate-950 shadow-md shadow-aov-gold/10"
                        : "text-slate-400 hover:bg-aov-surface hover:text-white hover:translate-x-1"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`h-5 w-5 ${active ? "text-slate-950" : "text-slate-400 group-hover:text-white"}`} />
                      <span>{label}</span>
                    </div>
                    {isItems && (
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${active ? "bg-slate-950/20 text-slate-950" : "bg-amber-500/10 text-amber-400 border border-amber-500/20"}`}>
                        Đang cập nhật
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>

            <div className="space-y-1.5">
              <div className="px-4 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                Công cụ
              </div>
              {TOOL_LINKS.map(({ href, label, icon: Icon }) => {
                const active = pathname === href || (href !== "/" && pathname.startsWith(href));
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={closeAll}
                    className={`group flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
                      active
                        ? "bg-aov-gold text-slate-950 shadow-md shadow-aov-gold/10"
                        : "text-slate-400 hover:bg-aov-surface hover:text-white hover:translate-x-1"
                    }`}
                  >
                    <Icon className={`h-5 w-5 ${active ? "text-slate-950" : "text-slate-400 group-hover:text-white"}`} />
                    <span>{label}</span>
                  </Link>
                );
              })}
            </div>
          </nav>

          {/* Footer */}
          <div className="p-6 border-t border-aov-border">
            <div className="text-[10px] text-slate-500 text-center uppercase tracking-widest font-bold">
              Meta Hub © 2026
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
