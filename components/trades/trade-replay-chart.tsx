"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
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
  const step = Math.max(Math.abs(entry) * 0.0035, 0.25); // ~0.35% move baseline
  for (let i = 0; i < 40; i++) {
    const time = baseTime + i * 3600;
    const wiggle =
      side === "long"
        ? i % 3 === 0
          ? step * 0.9
          : i % 3 === 1
            ? -step * 0.6
            : step * 0.4
        : i % 3 === 0
          ? -step * 0.9
          : i % 3 === 1
            ? step * 0.6
            : -step * 0.4;

    const c =
      exit != null && i === Math.floor(40 * 0.62)
        ? exit
        : o + wiggle;

    const wick = Math.max(step * 0.35, 0.15);
    const h = Math.max(o, c) + wick;
    const l = Math.min(o, c) - wick;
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
  const markersRef = useRef<{
    setMarkers: (markers: SeriesMarker<Time>[]) => void;
    detach?: () => void;
  } | null>(null);
  const fullDataRef = useRef<
    { time: Time; open: number; high: number; low: number; close: number }[]
  >([]);
  const allMarkersRef = useRef<SeriesMarker<Time>[]>([]);

  const initialIndex = useMemo(() => 20, []);
  const [replayIndex, setReplayIndex] = useState(initialIndex);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(300);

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
        // Keep transparent so it blends with the card background.
        background: { color: "transparent" },
        textColor: "rgba(255,255,255,0.75)",
        fontSize: 12,
        fontFamily:
          "var(--font-sans), ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial",
      },
      grid: {
        vertLines: { color: "rgba(255,255,255,0.06)" },
        horzLines: { color: "rgba(255,255,255,0.06)" },
      },
      width: containerRef.current.clientWidth,
      height: 440,
      rightPriceScale: {
        visible: true,
        borderVisible: false,
        scaleMargins: { top: 0.2, bottom: 0.2 },
      },
      timeScale: {
        timeVisible: true,
        secondsVisible: false,
        borderVisible: false,
        rightOffset: 2,
        barSpacing: 12,
        fixLeftEdge: true,
        fixRightEdge: true,
        lockVisibleTimeRangeOnResize: true,
      },
      crosshair: {
        vertLine: { labelBackgroundColor: "rgba(99,102,241,0.9)" },
        horzLine: { labelBackgroundColor: "rgba(99,102,241,0.9)" },
      },
    });

    const candlestickSeries = chart.addSeries(CandlestickSeries, {
      upColor: "#10b981",
      downColor: "#ef4444",
      borderDownColor: "#ef4444",
      borderUpColor: "#10b981",
      wickDownColor: "rgba(239,68,68,0.9)",
      wickUpColor: "rgba(16,185,129,0.9)",
      priceLineVisible: true,
      lastValueVisible: true,
    });

    const markers: SeriesMarker<Time>[] = [];
    const entryTime = candles[Math.floor(candles.length * 0.2)].time as Time;
    const exitTime = candles[Math.floor(candles.length * 0.62)].time as Time;
    if (entry_price != null) {
      markers.push({
        time: entryTime,
        position: side === "long" ? "belowBar" : "aboveBar",
        color: "#3b82f6",
        shape: side === "long" ? "arrowUp" : "arrowDown",
        text: "Entry",
      });
    }
    if (exit_price != null) {
      markers.push({
        time: exitTime,
        position: side === "long" ? "aboveBar" : "belowBar",
        color: "#8b5cf6",
        shape: "circle",
        text: "Exit",
      });
    }
    const seriesMarkers = createSeriesMarkers(candlestickSeries, markers);

    // TradingView-style horizontal levels (price coordinates).
    // These are anchored to the price scale, not absolute positioning.
    candlestickSeries.createPriceLine({
      price: entry,
      color: "rgba(59,130,246,0.9)",
      lineWidth: 2,
      lineStyle: 2,
      axisLabelVisible: true,
      title: "Entry",
    });
    if (stop_loss != null) {
      candlestickSeries.createPriceLine({
        price: stop_loss,
        color: "rgba(239,68,68,0.9)",
        lineWidth: 2,
        lineStyle: 2,
        axisLabelVisible: true,
        title: "SL",
      });
    }
    if (take_profit != null) {
      candlestickSeries.createPriceLine({
        price: take_profit,
        color: "rgba(16,185,129,0.9)",
        lineWidth: 2,
        lineStyle: 2,
        axisLabelVisible: true,
        title: "TP",
      });
    }

    // Save refs for replay updates.
    chartRef.current = chart;
    seriesRef.current = candlestickSeries;
    markersRef.current = seriesMarkers;
    fullDataRef.current =
      candles as { time: Time; open: number; high: number; low: number; close: number }[];
    allMarkersRef.current = markers;

    // Clamp replay start and draw initial visible window.
    const start = Math.min(Math.max(initialIndex, 1), fullDataRef.current.length);
    setReplayIndex(start);
    candlestickSeries.setData(fullDataRef.current.slice(0, start));

    // Markers should only appear once their time is visible.
    const lastTime = fullDataRef.current[Math.max(0, start - 1)]?.time;
    seriesMarkers.setMarkers(
      lastTime ? markers.filter((m) => m.time <= lastTime) : [],
    );

    // Auto-fit visible range so candles fill the container.
    chart.timeScale().fitContent();

    const handleResize = () => {
      if (containerRef.current && chartRef.current) {
        chartRef.current.applyOptions({ width: containerRef.current.clientWidth });
        chartRef.current.timeScale().fitContent();
      }
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      seriesMarkers.detach?.();
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
      markersRef.current = null;
      fullDataRef.current = [];
      allMarkersRef.current = [];
    };
  }, [pair, side, entry_price, exit_price, stop_loss, take_profit, initialIndex]);

  // Playback interval
  useEffect(() => {
    if (!isPlaying) return;
    const full = fullDataRef.current;
    if (!full.length) return;

    const interval = window.setInterval(() => {
      setReplayIndex((prev) => {
        if (prev >= full.length) return prev;
        return prev + 1;
      });
    }, speed);

    return () => window.clearInterval(interval);
  }, [isPlaying, speed]);

  // Render visible data + sync markers + keep chart auto-scrolling.
  useEffect(() => {
    const chart = chartRef.current;
    const series = seriesRef.current;
    const markerApi = markersRef.current;
    const full = fullDataRef.current;
    if (!chart || !series || !markerApi || !full.length) return;

    const clamped = Math.min(Math.max(replayIndex, 1), full.length);
    const visible = full.slice(0, clamped);
    series.setData(visible);

    const lastTime = visible[visible.length - 1]?.time;
    const markers = allMarkersRef.current;
    markerApi.setMarkers(lastTime ? markers.filter((m) => m.time <= lastTime) : []);

    // Keep the view moving forward as new candles appear.
    chart.timeScale().scrollToRealTime();
  }, [replayIndex]);

  if (entry_price == null) {
    return (
      <div className="flex h-[440px] items-center justify-center rounded-xl border border-border bg-bg text-sm text-mutedFg">
        No price data to display
      </div>
    );
  }

  const max = fullDataRef.current.length || Math.max(replayIndex, initialIndex);

  return (
    <div className="rounded-xl border border-border bg-bg p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-fg">{pair} — Replay</p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying(true)}
            className="h-9 rounded-md border border-border bg-bg px-3 text-sm text-fg hover:bg-muted"
          >
            ▶ Play
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying(false)}
            className="h-9 rounded-md border border-border bg-bg px-3 text-sm text-fg hover:bg-muted"
          >
            ⏸ Pause
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              const start = Math.min(Math.max(initialIndex, 1), max);
              setReplayIndex(start);
              chartRef.current?.timeScale().fitContent();
            }}
            className="h-9 rounded-md border border-border bg-bg px-3 text-sm text-fg hover:bg-muted"
          >
            Reset
          </button>
          <select
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="h-9 rounded-md border border-border bg-bg px-2 text-sm text-fg outline-none focus:ring-2 focus:ring-ring"
          >
            <option value={1000}>Slow</option>
            <option value={300}>Normal</option>
            <option value={100}>Fast</option>
          </select>
        </div>
      </div>

      <div className="mb-3">
        <input
          type="range"
          min={1}
          max={max}
          value={Math.min(replayIndex, max)}
          onChange={(e) => {
            setIsPlaying(false);
            setReplayIndex(Number(e.target.value));
          }}
          className="w-full accent-indigo-500"
        />
      </div>
      <div ref={containerRef} className="w-full" />
    </div>
  );
}
