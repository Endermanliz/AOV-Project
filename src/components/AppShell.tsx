"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Sidebar } from "@/components/Sidebar";

interface SidebarControlContextValue {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
}

const SidebarControlContext = createContext<SidebarControlContextValue>({
  sidebarOpen: false,
  toggleSidebar: () => {},
});

export function useSidebarControl() {
  return useContext(SidebarControlContext);
}

export function AppShell({
  patchVersion,
  children,
}: {
  patchVersion: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isRandomPage = pathname === "/random" || pathname.startsWith("/random/");
  const [sidebarOpen, setSidebarOpen] = useState(!isRandomPage);

  useEffect(() => {
    setSidebarOpen(!isRandomPage);
  }, [isRandomPage]);

  const toggleSidebar = () => setSidebarOpen((v) => !v);

  return (
    <SidebarControlContext.Provider value={{ sidebarOpen, toggleSidebar }}>
      <div className="flex min-h-screen">
        <Sidebar
          patchVersion={patchVersion}
          desktopOpen={sidebarOpen}
          onToggleDesktop={toggleSidebar}
          overlayOnDesktop={isRandomPage}
        />

        <main
          className={`flex-1 min-w-0 transition-[padding] duration-300 pt-14 lg:pt-0 ${
            !isRandomPage && sidebarOpen ? "lg:pl-[250px]" : ""
          } ${isRandomPage ? "lg:h-dvh lg:overflow-hidden" : ""}`}
        >
          {!isRandomPage && !sidebarOpen && (
            <div className="hidden lg:flex sticky top-0 z-30 h-12 items-center border-b border-aov-border/80 bg-aov-bg/95 px-4 backdrop-blur">
              <button
                type="button"
                onClick={toggleSidebar}
                title="Mở thanh điều hướng"
                aria-label="Mở Sidebar"
                className="inline-flex items-center justify-center rounded-lg border border-aov-gold/40 bg-aov-surface p-1.5 text-aov-gold transition hover:bg-aov-gold hover:text-slate-950"
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          )}

          <div
            className={
              isRandomPage
                ? "w-full max-w-none px-2.5 py-2 sm:px-3 lg:h-full"
                : `mx-auto max-w-7xl px-4 sm:px-6 ${sidebarOpen ? "py-8" : "py-5"}`
            }
          >
            {children}
          </div>
        </main>
      </div>
    </SidebarControlContext.Provider>
  );
}
