"use client";

import { useFormState } from "react-dom";
import { uploadScreenshotsAction, type UploadScreenshotResult } from "@/app/trades/[id]/actions";
import { Button } from "@/components/ui/button";

const initialState: UploadScreenshotResult = { ok: true };

export function ScreenshotUploadForm({ tradeId }: { tradeId: string }) {
  const [state, formAction] = useFormState(uploadScreenshotsAction, initialState);

  return (
    <form action={formAction} className="mt-4 space-y-3">
      <input type="hidden" name="tradeId" value={tradeId} />
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-sm text-mutedFg">
          <span>Add screenshot</span>
          <input
            type="file"
            name="files"
            accept="image/jpeg,image/png,image/gif,image/webp"
            multiple
            className="max-w-full text-sm text-fg file:mr-2 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-sm file:text-primaryFg file:hover:opacity-90"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-mutedFg">
          <span>Caption (optional)</span>
          <input
            type="text"
            name="caption"
            placeholder="e.g. Entry zone"
            className="h-9 w-40 rounded-md border border-border bg-bg px-2 text-sm text-fg outline-none focus:ring-2 focus:ring-ring"
          />
        </label>
        <Button type="submit" size="sm">
          Upload
        </Button>
      </div>
      {state && !state.ok && (
        <p className="text-sm text-rose-400">{state.error}</p>
      )}
    </form>
  );
}
