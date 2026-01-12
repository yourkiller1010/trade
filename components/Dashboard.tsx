"use client";

import React, { useEffect, useMemo, useState } from "react";
import ChartClient from "@/components/ChartClient";
import SignalCard from "@/components/SignalCard";
import RulesCard from "@/components/RulesCard";
import type { Candle, Signal, Mode } from "../lib/signals/engine";

const MARKETS = [
  { label: "EUR/USD (FX)", symbol: "EUR/USD" },
  { label: "GBP/USD (FX)", symbol: "GBP/USD" },
  { label: "USD/JPY (FX)", symbol: "USD/JPY" },
  { label: "GBP/CAD (FX)", symbol: "GBP/CAD" },
  { label: "XAU/USD (Gold)", symbol: "XAU/USD" },
  { label: "BTC/USD (Crypto)", symbol: "BTC/USD" },

  // OTC labels (provider-dependent)
  { label: "EUR/USD OTC (label)", symbol: "EUR/USD" },
  { label: "GBP/USD OTC (label)", symbol: "GBP/USD" }
];

const INTERVALS = [
  { label: "1m", value: "1min" },
  { label: "5m", value: "5min" },
  { label: "15m", value: "15min" }
];

const MODES: { label: string; value: Mode; desc: string }[] = [
  { label: "One Man Army — Binary SAFE (Best)", value: "BINARY_SAFE", desc: "Highest selectivity + strict filters (best for binary/OTC)." },
  { label: "One Man Army — Binary SCALP", value: "BINARY_SCALP", desc: "More signals. Still filtered. Use discipline." },
  { label: "One Man Army — Forex / Swing", value: "FOREX_SWING", desc: "Longer horizon. Less strict filters." }
];

const EXPIRY_PRESETS: Record<string, { label: string; value: string }[]> = {
  "1min": [
    { label: "2m (recommended)", value: "2m" },
    { label: "3m", value: "3m" },
    { label: "5m", value: "5m" }
  ],
  "5min": [
    { label: "10m (recommended)", value: "10m" },
    { label: "15m", value: "15m" },
    { label: "20m", value: "20m" }
  ],
  "15min": [
    { label: "30m (recommended)", value: "30m" },
    { label: "45m", value: "45m" },
    { label: "60m", value: "60m" }
  ]
};

async function getJSON<T>(url: string): Promise<T> {
  const r = await fetch(url, { cache: "no-store" });
  const j = await r.json();
  if (!r.ok || (j as any).error) throw new Error((j as any).error || `HTTP ${r.status}`);
  return j;
}

export default function Dashboard() {
  const [symbol, setSymbol] = useState(MARKETS[0].symbol);
  const [customSymbol, setCustomSymbol] = useState("");
  const [interval, setInterval] = useState("1min");
  const [expiry, setExpiry] = useState(EXPIRY_PRESETS["1min"][0].value);

  const [mode, setMode] = useState<Mode>("BINARY_SAFE");
  const [useHeikinAshi, setUseHeikinAshi] = useState(true);

  const [candles, setCandles] = useState<Candle[]>([]);
  const [signal, setSignal] = useState<Signal | null>(null);
  const [err, setErr] = useState("");

  const activeSymbol = useMemo(() => (customSymbol.trim() ? customSymbol.trim() : symbol), [customSymbol, symbol]);
  const title = useMemo(() => customSymbol.trim() ? `${customSymbol.trim()} (Custom)` : (MARKETS.find(x => x.symbol === symbol)?.label || symbol), [symbol, customSymbol]);
  const modeDesc = useMemo(() => MODES.find(m => m.value === mode)?.desc || "", [mode]);

  useEffect(() => {
    const list = EXPIRY_PRESETS[interval] || [];
    setExpiry(list[0]?.value || "2m");
  }, [interval]);

  async function load() {
    setErr("");
    try {
      const ha = useHeikinAshi ? "1" : "0";
      const c = await getJSON<{ candles: Candle[] }>(
        `/api/candles?symbol=${encodeURIComponent(activeSymbol)}&interval=${encodeURIComponent(interval)}&outputsize=240&ha=${ha}`
      );
      setCandles(c.candles || []);
      const s = await getJSON<{ signal: Signal }>(
        `/api/signal?symbol=${encodeURIComponent(activeSymbol)}&interval=${encodeURIComponent(interval)}&outputsize=240&mode=${mode}&ha=${ha}`
      );
      setSignal(s.signal);
    } catch (e: any) {
      setErr(e?.message || String(e));
    }
  }

  useEffect(() => {
    load();
    const t = setInterval(load, 20000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbol, customSymbol, interval, mode, useHeikinAshi]);

  return (
    <>
      <div className="topbar">
        <div className="brand">
          <div className="logo" />
          <div>
            <h1>One Man Army — Signal Lab</h1>
            <p>Heikin Ashi • EMA55 • MACD • Doji warnings • Premium grid</p>
          </div>
        </div>

        <div className="controls">
          <select value={symbol} onChange={(e) => setSymbol(e.target.value)} title="Market">
            {MARKETS.map(m => <option key={m.label} value={m.symbol}>{m.label}</option>)}
          </select>

          <input
            value={customSymbol}
            onChange={(e) => setCustomSymbol(e.target.value)}
            placeholder="Custom symbol (optional)"
            title="Custom symbol (override)"
            style={{ minWidth: 200 }}
          />

          <select value={interval} onChange={(e) => setInterval(e.target.value)} title="Chart timeframe">
            {INTERVALS.map(i => <option key={i.value} value={i.value}>{i.label}</option>)}
          </select>

          <select value={expiry} onChange={(e) => setExpiry(e.target.value)} title="Binary expiry (suggested)">
            {(EXPIRY_PRESETS[interval] || []).map(x => <option key={x.value} value={x.value}>{x.label}</option>)}
          </select>

          <select value={mode} onChange={(e) => setMode(e.target.value as Mode)} title="Strategy mode">
            {MODES.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
          </select>

          <button className={useHeikinAshi ? "primary" : ""} onClick={() => setUseHeikinAshi(v => !v)} title="Toggle Heikin Ashi">
            {useHeikinAshi ? "Heikin Ashi: ON" : "Heikin Ashi: OFF"}
          </button>

          <button className="primary" onClick={load}>Refresh</button>
        </div>
      </div>

      <div className="grid">
        <div className="panel">
          <div className="panelHead">
            <div>
              <div className="panelTitle">{title}</div>
              <div className="subtle">
                Timeframe: {interval} • Suggested expiry: {expiry} • Mode: {mode.replace("_", " ")} • HA: {useHeikinAshi ? "ON" : "OFF"}
              </div>
            </div>
            <div className="subtle">{modeDesc}</div>
          </div>
          <div style={{ padding: 10 }}>
            <ChartClient candles={candles} />
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <SignalCard signal={signal} />

          {signal?.warnings?.length ? (
            <div className="card" style={{ borderColor: "rgba(255,212,59,.30)" }}>
              <div className="panelTitle">Warnings</div>
              <div className="hr" />
              <div className="small" style={{ whiteSpace: "pre-wrap" }}>
                {signal.warnings.map((w, i) => `• ${w}`).join("\n")}
              </div>
            </div>
          ) : null}

          {err ? (
            <div className="card" style={{ borderColor: "rgba(255,77,109,.40)" }}>
              <div className="panelTitle">Error</div>
              <div className="hr" />
              <div className="reason">{err}</div>
              <div className="hr" />
              <div className="small">
                Fix: Add <span className="kbd">TWELVEDATA_API_KEY</span> to Vercel env vars or <span className="kbd">.env.local</span>.
                <br />
                Note: OTC items here are labels — your data provider may not have separate OTC symbols.
              </div>
            </div>
          ) : null}

          <RulesCard />

          <div className="card">
            <div className="panelTitle">Binary Timing (quick)</div>
            <div className="hr" />
            <div className="small">
              Suggested expiry is shown above (you can change it). For binary: avoid late entries and avoid EMA-touch zone.
              The <b>Binary SAFE</b> mode is the most selective.
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
