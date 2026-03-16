import { AppShell } from "@/components/dashboard/app-shell";
import { getCurrentUser } from "@/lib/supabase/client";
import { getAlerts } from "@/lib/alerts";
import { redirect } from "next/navigation";

export default async function AnalyticsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const alerts = await getAlerts(user.id);
  return (
    <AppShell title="Analytics" alerts={alerts}>
      {children}
    </AppShell>
  );
}

