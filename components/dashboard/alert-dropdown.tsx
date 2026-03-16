"use client";

import { useRouter } from "next/navigation";
import { useRef, useEffect, useState } from "react";
import { Bell } from "lucide-react";
import type { AlertRow } from "@/lib/alerts";
import { markAlertReadAction, markAllAlertsReadAction } from "@/app/dashboard/actions";
import { Button } from "@/components/ui/button";

function formatTime(value: string) {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

export function AlertDropdown({ alerts }: { alerts: AlertRow[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const unread = alerts.filter((a) => !a.read);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function handleMarkRead(id: string) {
    await markAlertReadAction(id);
    router.refresh();
  }

  async function handleMarkAllRead() {
    await markAllAlertsReadAction();
    router.refresh();
    setOpen(false);
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="relative flex h-9 w-9 items-center justify-center rounded-md border border-border bg-card text-mutedFg hover:bg-muted hover:text-fg"
        aria-label="Notifications"
      >
        <Bell className="h-4 w-4" />
        {unread.length > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-medium text-white">
            {unread.length > 9 ? "9+" : unread.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-xl border border-border bg-card shadow-soft-xl">
          <div className="flex items-center justify-between border-b border-border p-3">
            <span className="text-sm font-semibold text-fg">Notifications</span>
            {unread.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-xs"
                onClick={handleMarkAllRead}
              >
                Mark all read
              </Button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {alerts.length === 0 ? (
              <p className="p-4 text-center text-sm text-mutedFg">
                No alerts
              </p>
            ) : (
              alerts.slice(0, 15).map((alert) => (
                <div
                  key={alert.id}
                  className={`border-b border-border p-3 text-sm last:border-b-0 ${
                    alert.read ? "opacity-75" : "bg-muted/30"
                  }`}
                >
                  <p className="text-fg">{alert.message}</p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="text-xs text-mutedFg">
                      {formatTime(alert.created_at)}
                      {alert.read ? " · Read" : ""}
                    </span>
                    {!alert.read && (
                      <button
                        type="button"
                        onClick={() => handleMarkRead(alert.id)}
                        className="text-xs text-primary hover:underline"
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
