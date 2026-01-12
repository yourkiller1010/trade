import type { Candle } from "./engine";

/**
 * Convert standard OHLC candles to Heikin Ashi candles.
 * Output candles keep the same `time` values.
 */
export function toHeikinAshi(candles: Candle[]): Candle[] {
  if (!candles || candles.length === 0) return [];
  const out: Candle[] = [];

  const first = candles[0];
  let haClosePrev = (first.open + first.high + first.low + first.close) / 4;
  let haOpenPrev = (first.open + first.close) / 2;

  out.push({
    time: first.time,
    open: haOpenPrev,
    high: Math.max(first.high, haOpenPrev, haClosePrev),
    low: Math.min(first.low, haOpenPrev, haClosePrev),
    close: haClosePrev,
    volume: first.volume
  });

  for (let i = 1; i < candles.length; i++) {
    const c = candles[i];
    const haClose = (c.open + c.high + c.low + c.close) / 4;
    const haOpen = (haOpenPrev + haClosePrev) / 2;

    out.push({
      time: c.time,
      open: haOpen,
      high: Math.max(c.high, haOpen, haClose),
      low: Math.min(c.low, haOpen, haClose),
      close: haClose,
      volume: c.volume
    });

    haOpenPrev = haOpen;
    haClosePrev = haClose;
  }
  return out;
}
