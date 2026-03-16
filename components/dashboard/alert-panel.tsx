"use client";

import { useRouter } from "next/navigation";
import { AlertCircle, X } from "lucide-react";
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

export function AlertPanel({ alerts }: { alerts: AlertRow[] }) {
  const router = useRouter();
  const unread = alerts.filter((a) => !a.read);

  async function handleMarkRead(id: string) {
    await markAlertReadAction(id);
    router.refresh();
  }

  async function handleMarkAllRead() {
    await markAllAlertsReadAction();
    router.refresh();
  }

  if (alerts.length === 0) return null;

  return (
    <div className="rounded-xl border border-border bg-bg p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-mutedFg" />
          <p className="text-sm font-semibold">Notifications</p>
          {unread.length > 0 && (
            <span className="rounded-full bg-primary/20 px-2 py-0.5 text-xs font-medium text-fg">
              {unread.length} unread
            </span>
          )}
        </div>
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

      <ul className="mt-3 space-y-2">
        {alerts.slice(0, 10).map((alert) => (
          <li
            key={alert.id}
            className={`flex items-start gap-3 rounded-lg border border-border p-3 text-sm ${
              alert.read ? "opacity-75" : "bg-card"
            }`}
          >
            <div className="min-w-0 flex-1">
              <p className="font-medium text-fg">{alert.message}</p>
              <p className="mt-1 text-xs text-mutedFg">
                {formatTime(alert.created_at)}
                {alert.read ? " · Read" : ""}
              </p>
            </div>
            {!alert.read && (
              <button
                type="button"
                onClick={() => handleMarkRead(alert.id)}
                className="shrink-0 rounded p-1 text-mutedFg hover:bg-muted hover:text-fg"
                aria-label="Mark as read"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
