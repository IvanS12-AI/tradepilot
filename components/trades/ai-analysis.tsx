"use client";

import { useMemo, useState } from "react";
import { analyzeTrade, type AiTradeInput } from "@/lib/ai-analysis";

function SparkleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
      <path
        d="M12 2l1.2 4.2L17.4 8 13.2 9.2 12 13.4 10.8 9.2 6.6 8l4.2-1.8L12 2z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M19 12l.7 2.3L22 15l-2.3.7L19 18l-.7-2.3L16 15l2.3-.7L19 12z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function AiAnalysisCard({ trade }: { trade: AiTradeInput }) {
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState<string>("");
  const [error, setError] = useState<string>("");

  const disabled = useMemo(() => loading, [loading]);

  async function run() {
    setError("");
    setLoading(true);
    try {
      const result = await analyzeTrade(trade);
      setText(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "AI request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-xl border border-border bg-bg p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-fg">
            <SparkleIcon />
          </span>
          <div>
            <p className="text-sm font-semibold text-fg">AI Analysis</p>
            <p className="text-xs text-mutedFg">Coach-style feedback for this trade</p>
          </div>
        </div>

        <button
          type="button"
          onClick={run}
          disabled={disabled}
          className="inline-flex h-9 items-center rounded-md bg-primary px-3.5 text-sm font-medium text-primaryFg hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Analyzing…" : "Analyze Trade"}
        </button>
      </div>

      {error ? (
        <div className="mt-4 rounded-lg border border-border bg-muted px-3 py-2 text-sm text-rose-300">
          {error}
        </div>
      ) : null}

      {text ? (
        <div className="mt-4 rounded-lg border border-border bg-bg px-4 py-3">
          <div className="whitespace-pre-wrap text-sm text-mutedFg">{text}</div>
        </div>
      ) : (
        <p className="mt-4 text-sm text-mutedFg">
          Click <span className="text-fg">Analyze Trade</span> to get short, actionable feedback.
        </p>
      )}
    </div>
  );
}

