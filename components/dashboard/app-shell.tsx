"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, BookOpen, LayoutDashboard, Settings, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { AlertDropdown } from "@/components/dashboard/alert-dropdown";
import type { AlertRow } from "@/lib/alerts";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/trades", label: "Trades", icon: TrendingUp },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/strategies", label: "Strategies", icon: BookOpen },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({
  title,
  children,
  alerts = [],
}: {
  title: string;
  children: React.ReactNode;
  alerts?: AlertRow[];
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-bg">
      <div className="mx-auto flex min-h-screen w-full max-w-[1400px]">
        <aside className="hidden w-64 flex-col border-r border-border bg-card md:flex">
          <div className="flex h-14 items-center px-4">
            <Link
              href="/dashboard"
              className="flex items-center gap-2 font-semibold tracking-tight"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primaryFg">
                TP
              </span>
              <span>TradePilot</span>
            </Link>
          </div>
          <nav className="flex-1 px-2 py-4">
            <div className="space-y-1">
              {nav.map((item) => {
                const active =
                  pathname === item.href || pathname?.startsWith(item.href + "/");
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors",
                      active
                        ? "bg-muted text-fg"
                        : "text-mutedFg hover:bg-muted hover:text-fg",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </nav>
          <div className="border-t border-border p-4">
            <div className="flex items-center gap-3">
              <Avatar>
                <AvatarFallback>JD</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">Jane Doe</p>
                <p className="truncate text-xs text-mutedFg">jane@tradepilot.ai</p>
              </div>
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-10 border-b border-border bg-bg/80 backdrop-blur">
            <div className="flex h-14 items-center gap-3 px-4">
              <div className="flex items-center gap-2 md:hidden">
                <Link href="/dashboard" className="font-semibold">
                  TradePilot
                </Link>
              </div>

              <div className="min-w-0 flex-1">
                <h1 className="truncate text-sm font-semibold">{title}</h1>
              </div>

              <ThemeToggle />

              <AlertDropdown alerts={alerts} />

              <div className="ml-2 flex items-center gap-2">
                <Avatar className="h-9 w-9">
                  <AvatarFallback>JD</AvatarFallback>
                </Avatar>
                <form action="/auth/logout" method="post" className="hidden sm:block">
                  <Button type="submit" variant="ghost">
                    Logout
                  </Button>
                </form>
              </div>
            </div>
          </header>

          <main className="flex-1 px-4 py-6">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-soft-xl">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

