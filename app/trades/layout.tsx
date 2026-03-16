import { AppShell } from "@/components/dashboard/app-shell";
import { getCurrentUser } from "@/lib/supabase/client";
import { getAlerts } from "@/lib/alerts";
import { redirect } from "next/navigation";

export default async function TradesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const alerts = await getAlerts(user.id);
  return (
    <AppShell title="Trades" alerts={alerts}>
      {children}
    </AppShell>
  );
}

