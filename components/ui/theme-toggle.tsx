"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex items-center gap-2">
      <span className="hidden text-xs text-mutedFg sm:inline">Theme</span>
      <select
        value={theme}
        onChange={(e) => setTheme(e.target.value)}
        className="h-9 rounded-md border border-border bg-card px-3 text-sm text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label="Theme"
      >
        <option value="light">Light</option>
        <option value="dark">Dark</option>
        <option value="gray">Gray</option>
      </select>
      <Button
        type="button"
        variant="ghost"
        className="hidden sm:inline-flex"
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      >
        Toggle
      </Button>
    </div>
  );
}

