"use server";

import { redirect } from "next/navigation";
import { deleteTrade } from "@/lib/trades";

export async function deleteTradeAction(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!id) {
    redirect("/trades");
  }

  await deleteTrade(id);
  redirect("/trades");
}

