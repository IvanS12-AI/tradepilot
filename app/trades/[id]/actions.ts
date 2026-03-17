"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/client";
import { getCurrentUser } from "@/lib/supabase/client";

const BUCKET = "trade-screenshots";
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];

function extFromMime(mime: string): string {
  const map: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/gif": "gif",
    "image/webp": "webp",
  };
  return map[mime] ?? "jpg";
}

export type UploadScreenshotResult = { ok: true } | { ok: false; error: string };

export async function uploadScreenshotsAction(
  _prev: UploadScreenshotResult | null,
  formData: FormData,
): Promise<UploadScreenshotResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Not authenticated" };

  const tradeId = String(formData.get("tradeId") ?? "").trim();
  if (!tradeId) return { ok: false, error: "Missing trade ID" };

  const caption = String(formData.get("caption") ?? "").trim() || null;
  const files = formData.getAll("files") as File[];
  const toUpload = files.filter((f) => f && f.size > 0 && ALLOWED_TYPES.includes(f.type));

  if (toUpload.length === 0) {
    return { ok: false, error: "No valid image file (use JPEG, PNG, GIF, or WebP)." };
  }

  const supabase = await createServerSupabaseClient();

  // Ensure trade exists (RLS will enforce user access)
  const { data: trade, error: tradeError } = await supabase
    .from("trades")
    .select("id")
    .eq("id", tradeId)
    .single();

  if (tradeError || !trade) {
    return { ok: false, error: "Trade not found" };
  }

  const basePath = `${user.id}/${tradeId}`;

  for (const file of toUpload) {
    const ext = extFromMime(file.type);
    const path = `${basePath}/${crypto.randomUUID()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(path, file, { contentType: file.type, upsert: false });

    if (uploadError) {
      return { ok: false, error: `Upload failed: ${uploadError.message}` };
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from(BUCKET).getPublicUrl(path);

    // user_id is set automatically via Supabase RLS (auth.uid() default); do not pass from frontend.
    const { error: insertError } = await supabase.from("trade_screenshots").insert({
      trade_id: tradeId,
      url: publicUrl,
      caption: caption || null,
    });

    if (insertError) {
      return { ok: false, error: `Save failed: ${insertError.message}` };
    }
  }

  revalidatePath(`/trades/${tradeId}`);
  redirect(`/trades/${tradeId}`);
}
