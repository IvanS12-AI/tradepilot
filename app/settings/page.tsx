import { ThemeToggle } from "@/components/ui/theme-toggle";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-mutedFg">Manage preferences</p>
        <h2 className="mt-1 text-lg font-semibold">Settings</h2>
      </div>

      <div className="rounded-xl border border-border bg-bg p-4">
        <p className="text-sm font-semibold">Appearance</p>
        <div className="mt-3">
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}

