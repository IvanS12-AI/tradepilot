"use server";

import { revalidatePath } from "next/cache";
import { markAlertRead, markAllAlertsRead } from "@/lib/alerts";
import { getCurrentUser } from "@/lib/supabase/client";

export async function markAlertReadAction(alertId: string) {
  const user = await getCurrentUser();
  if (!user) return;
  await markAlertRead(alertId);
  revalidatePath("/dashboard");
}

export async function markAllAlertsReadAction() {
  const user = await getCurrentUser();
  if (!user) return;
  await markAllAlertsRead(user.id);
  revalidatePath("/dashboard");
}
