"use client";

import React, { useEffect, useRef } from "react";
import type { Candle } from "../lib/signals/engine";

export default function ChartClient({ candles }: { candles: Candle[] }) {
  const elRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<any>(null);
  const seriesRef = useRef<any>(null);

  useEffect(() => {
    let disposed = false;

    async function init() {
      if (!elRef.current || chartRef.current) return;
      const mod = await import("lightweight-charts");
      if (disposed) return;

      const chart = mod.createChart(elRef.current, {
        height: 560,
        layout: { background: { color: "transparent" }, textColor: "#eaeefc" },
        grid: { vertLines: { color: "rgba(255,255,255,.06)" }, horzLines: { color: "rgba(255,255,255,.06)" } },
        rightPriceScale: { borderColor: "rgba(255,255,255,.10)" },
        timeScale: { borderColor: "rgba(255,255,255,.10)" }
      });

      const series = chart.addCandlestickSeries({
        upColor: "rgba(32,201,151,.95)",
        downColor: "rgba(255,77,109,.95)",
        borderUpColor: "rgba(32,201,151,.95)",
        borderDownColor: "rgba(255,77,109,.95)",
        wickUpColor: "rgba(32,201,151,.75)",
        wickDownColor: "rgba(255,77,109,.75)",
      });

      chartRef.current = chart;
      seriesRef.current = series;

      const onResize = () => {
        if (!elRef.current) return;
        chart.applyOptions({ width: elRef.current.clientWidth });
      };
      onResize();
      window.addEventListener("resize", onResize);

      return () => {
        window.removeEventListener("resize", onResize);
        chart.remove();
      };
    }

    const cleanupPromise = init();

    return () => {
      disposed = true;
      (async () => {
        const cleanup = await cleanupPromise;
        if (typeof cleanup === "function") cleanup();
      })();
    };
  }, []);

  useEffect(() => {
    const series = seriesRef.current;
    const chart = chartRef.current;
    if (!series || !chart) return;
    series.setData(
      (candles || []).map(c => ({
        time: c.time as any,
        open: c.open,
        high: c.high,
        low: c.low,
        close: c.close
      }))
    );
    chart.timeScale().fitContent();
  }, [candles]);

  return <div ref={elRef} style={{ width: "100%", height: 560 }} />;
}
