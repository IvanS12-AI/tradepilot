"use server";

import { redirect } from "next/navigation";
import { createStrategy } from "@/lib/strategies";

export async function createStrategyAction(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const session = String(formData.get("session") ?? "").trim() || null;
  const riskRaw = String(formData.get("risk") ?? "").trim();
  const rulesRaw = String(formData.get("rules") ?? "").trim();

  if (!name) {
    redirect("/strategies/new?error=" + encodeURIComponent("Name is required."));
  }

  let risk: number | null = null;
  if (riskRaw) {
    const n = Number(riskRaw);
    if (!Number.isNaN(n)) risk = n;
  }

  let rules: unknown | null = null;
  if (rulesRaw) {
    try {
      rules = JSON.parse(rulesRaw);
    } catch {
      redirect(
        "/strategies/new?error=" +
          encodeURIComponent("Rules must be valid JSON."),
      );
    }
  }

  const { id } = await createStrategy({
    name,
    description,
    session: session as "Asia" | "London" | "New York" | null,
    risk,
    rules,
  });

  redirect(`/strategies/${id}`);
}

