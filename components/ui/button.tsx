"use client";

import * as React from "react";
import { cn } from "@/lib/utils/cn";

type Variant = "default" | "ghost";
type Size = "sm" | "md";

export function Button({
  className,
  variant = "default",
  size = "md",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
}) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md border text-sm font-medium transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:opacity-50 disabled:pointer-events-none",
        size === "sm" ? "h-8 px-3" : "h-9 px-3.5",
        variant === "ghost"
          ? "border-transparent bg-transparent hover:bg-muted text-fg"
          : "border-border bg-primary text-primaryFg hover:opacity-90",
        className,
      )}
      {...props}
    />
  );
}

