import { ema, macd, slope } from "./indicators";

export type Candle = {
  time: number; // unix seconds
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
};

export type Signal = {
  action: "BUY" | "SELL" | "NONE";
  confidence: number; // 0..100
  reason: string;
  warnings?: string[];
  meta?: Record<string, unknown>;
};

function body(c: Candle) { return Math.abs(c.close - c.open); }
function range(c: Candle) { return Math.abs(c.high - c.low); }
function dir(c: Candle) { return c.close > c.open ? 1 : c.close < c.open ? -1 : 0; }
function dojiLike(c: Candle) {
  const r = range(c);
  if (r === 0) return false;
  return body(c) / r < 0.25;
}
function wickTop(c: Candle) { return c.high - Math.max(c.open, c.close); }
function wickBottom(c: Candle) { return Math.min(c.open, c.close) - c.low; }
function avgRange(candles: Candle[], n: number) {
  const slice = candles.slice(-n);
  const total = slice.reduce((s, c) => s + range(c), 0);
  return total / Math.max(1, slice.length);
}

export type Mode = "BINARY_SAFE" | "BINARY_SCALP" | "FOREX_SWING";

/**
 * One Man Army Engine (Heikin Ashi + EMA55 + MACD)
 * - Trend: EMA55 slope
 * - Pullback: 2–3 small opposite candles before confirmation
 * - Momentum release: MACD histogram re-expands
 * - Doji warnings and strict no-trade zones (binary-friendly)
 */
export function generateSignal(candles: Candle[], mode: Mode = "BINARY_SAFE"): Signal {
  if (!candles || candles.length < 90) {
    return { action: "NONE", confidence: 0, reason: "Not enough candles (need ~90+)" };
  }

  const warnings: string[] = [];
  const closes = candles.map(c => c.close);
  const ema55 = ema(closes, 55);
  const emaSlope = slope(ema55, 8);
  const { hist } = macd(closes, 12, 26, 9);

  const c0 = candles[candles.length - 1]; // latest
  const c1 = candles[candles.length - 2];
  const c2 = candles[candles.length - 3];
  const c3 = candles[candles.length - 4];
  const c4 = candles[candles.length - 5];

  const ar = avgRange(candles, 20);
  const emaNow = ema55[ema55.length - 1];
  const dist = Math.abs(c0.close - emaNow);

  // Warnings
  if (dojiLike(c0)) warnings.push("Doji/indecision on latest candle → avoid new entry, protect profit.");
  if (ar > 0 && range(c0) < ar * 0.35) warnings.push("Very low volatility → binary last-second flips more likely.");

  // Base no-trade filters
  const flatThresh = mode === "FOREX_SWING" ? 5e-8 : 1e-7;
  if (Math.abs(emaSlope) < flatThresh) {
    return { action: "NONE", confidence: 0, reason: "EMA55 flat → chop (skip)", warnings, meta: { emaSlope } };
  }

  const touchFactor = mode === "BINARY_SAFE" ? 0.22 : mode === "BINARY_SCALP" ? 0.18 : 0.14;
  if (ar > 0 && dist < ar * touchFactor) {
    return { action: "NONE", confidence: 0, reason: "Too close to EMA55 (decision zone) → skip", warnings, meta: { dist, ar } };
  }

  const trend = emaSlope > 0 ? "UP" : "DOWN";

  // MACD momentum release
  const h0 = hist[hist.length - 1];
  const h1 = hist[hist.length - 2];
  const h2 = hist[hist.length - 3];
  const expandingUp = h0 > h1 && h1 > h2;
  const expandingDown = h0 < h1 && h1 < h2;

  // Confirmation candle
  const boost = mode === "BINARY_SAFE" ? 1.10 : mode === "BINARY_SCALP" ? 1.00 : 0.90;
  const confirmBull = dir(c1) === 1 && body(c1) >= body(c2) * boost;
  const confirmBear = dir(c1) === -1 && body(c1) >= body(c2) * boost;

  // Pullback
  const pullbackUp = dir(c2) <= 0 && dir(c3) <= 0 && body(c2) <= body(c1) && body(c3) <= body(c1);
  const pullbackDown = dir(c2) >= 0 && dir(c3) >= 0 && body(c2) <= body(c1) && body(c3) <= body(c1);

  // HA wick filters (binary-safe)
  const wickGate = mode === "BINARY_SAFE";
  const noLowerWick = wickBottom(c1) <= ar * 0.05; // bull
  const noUpperWick = wickTop(c1) <= ar * 0.05;    // bear

  // Over-extension avoidance
  const extFactor = mode === "BINARY_SAFE" ? 2.0 : 2.4;
  const extendedUp = [c1, c2, c3, c4].every(x => dir(x) >= 0) && (body(c1) + body(c2) + body(c3)) > ar * extFactor;
  const extendedDown = [c1, c2, c3, c4].every(x => dir(x) <= 0) && (body(c1) + body(c2) + body(c3)) > ar * extFactor;
  if (extendedUp || extendedDown) {
    return { action: "NONE", confidence: 0, reason: "Over-extended move → wait for pullback", warnings };
  }

  if (trend === "UP" && pullbackUp && confirmBull && expandingUp) {
    if (wickGate && !noLowerWick) {
      return { action: "NONE", confidence: 0, reason: "Binary SAFE: bullish candle has lower wick → wait", warnings };
    }
    return { action: "BUY", confidence: mode === "FOREX_SWING" ? 70 : 80, reason: "UP trend + pullback + bullish confirmation + MACD expanding", warnings, meta: { mode } };
  }

  if (trend === "DOWN" && pullbackDown && confirmBear && expandingDown) {
    if (wickGate && !noUpperWick) {
      return { action: "NONE", confidence: 0, reason: "Binary SAFE: bearish candle has upper wick → wait", warnings };
    }
    return { action: "SELL", confidence: mode === "FOREX_SWING" ? 70 : 80, reason: "DOWN trend + pullback + bearish confirmation + MACD expanding", warnings, meta: { mode } };
  }

  if (dojiLike(c1) || dojiLike(c2)) warnings.push("Recent doji/indecision in last candles → reduce risk or skip.");

  return { action: "NONE", confidence: 0, reason: "No A+ setup (patience wins)", warnings, meta: { mode } };
}
