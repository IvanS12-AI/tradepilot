"use client";

import React, { useEffect, useRef } from "react";
import {
  createChart,
  CandlestickSeries,
  createSeriesMarkers,
  type IChartApi,
  type ISeriesApi,
  type SeriesMarker,
  type Time,
} from "lightweight-charts";

type TradeReplayChartProps = {
  pair: string;
  side: "long" | "short";
  entry_price: number | null;
  exit_price: number | null;
  stop_loss: number | null;
  take_profit: number | null;
};

function buildSyntheticCandles(
  entry: number,
  exit: number | null,
  sl: number | null,
  tp: number | null,
  side: "long" | "short",
): { time: number; open: number; high: number; low: number; close: number }[] {
  const bars: { time: number; open: number; high: number; low: number; close: number }[] = [];
  const baseTime = Math.floor(Date.UTC(2024, 0, 1) / 1000);
  let o = entry;
  for (let i = 0; i < 12; i++) {
    const time = baseTime + i * 3600;
    const c = i === 5 ? (exit ?? entry) : o + (side === "long" ? (i % 2 === 0 ? 0.2 : -0.1) : (i % 2 === 0 ? -0.2 : 0.1));
    const h = Math.max(o, c) + 0.1;
    const l = Math.min(o, c) - 0.1;
    bars.push({ time, open: o, high: h, low: l, close: c });
    o = c;
  }
  return bars;
}

export function TradeReplayChart({
  pair,
  side,
  entry_price,
  exit_price,
  stop_loss,
  take_profit,
}: TradeReplayChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);

  useEffect(() => {
    if (!containerRef.current || entry_price == null) return;

    const entry = entry_price;
    const candles = buildSyntheticCandles(
      entry,
      exit_price,
      stop_loss,
      take_profit,
      side,
    );

    const chart = createChart(containerRef.current, {
      layout: {
        textColor: "rgba(255,255,255,0.7)",
      },
      grid: {
        vertLines: { color: "rgba(255,255,255,0.06)" },
        horzLines: { color: "rgba(255,255,255,0.06)" },
      },
      width: containerRef.current.clientWidth,
      height: 340,
      timeScale: { timeVisible: true, secondsVisible: false },
      rightPriceScale: { borderColor: "rgba(255,255,255,0.12)" },
    });

    const candlestickSeries = chart.addSeries(CandlestickSeries, {
      upColor: "#10b981",
      downColor: "#ef4444",
      borderDownColor: "#ef4444",
      borderUpColor: "#10b981",
    });

    candlestickSeries.setData(
      candles as { time: Time; open: number; high: number; low: number; close: number }[],
    );

    const midTime = candles[Math.floor(candles.length / 2)].time as Time;
    const t1 = candles[1].time as Time;
    const t2 = candles[candles.length - 3].time as Time;
    const t3 = candles[candles.length - 2].time as Time;

    const markers: SeriesMarker<Time>[] = [];
    if (entry_price != null) {
      markers.push({
        time: t1,
        position: side === "long" ? "belowBar" : "aboveBar",
        color: "#3b82f6",
        shape: side === "long" ? "arrowUp" : "arrowDown",
        text: "Entry",
      });
    }
    if (exit_price != null) {
      markers.push({
        time: midTime,
        position: side === "long" ? "aboveBar" : "belowBar",
        color: "#8b5cf6",
        shape: "circle",
        text: "Exit",
      });
    }
    if (stop_loss != null) {
      markers.push({
        time: t2,
        position: "belowBar",
        color: "#ef4444",
        shape: "arrowDown",
        text: "SL",
      });
    }
    if (take_profit != null) {
      markers.push({
        time: t3,
        position: "aboveBar",
        color: "#10b981",
        shape: "arrowUp",
        text: "TP",
      });
    }

    const seriesMarkers = createSeriesMarkers(candlestickSeries, markers);
    seriesMarkers.setMarkers(markers);

    chart.timeScale().fitContent();

    chartRef.current = chart;
    seriesRef.current = candlestickSeries;

    const handleResize = () => {
      if (containerRef.current && chartRef.current)
        chartRef.current.applyOptions({ width: containerRef.current.clientWidth });
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      seriesMarkers.detach?.();
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, [pair, side, entry_price, exit_price, stop_loss, take_profit]);

  if (entry_price == null) {
    return (
      <div className="flex h-[340px] items-center justify-center rounded-xl border border-border bg-bg text-sm text-mutedFg">
        No price data to display
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-bg p-4">
      <p className="mb-2 text-sm font-semibold text-fg">{pair} — Replay</p>
      <div ref={containerRef} className="w-full" />
    </div>
  );
}
