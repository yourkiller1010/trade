import type { Candle } from "../signals/engine";

function normalizeSymbol(symbol: string) {
  return symbol.trim();
}

function toCandleArray(values: any[]): Candle[] {
  // values expected oldest-first
  return values
    .map(v => ({
      time: Math.floor(new Date(v.datetime).getTime() / 1000),
      open: Number(v.open),
      high: Number(v.high),
      low: Number(v.low),
      close: Number(v.close),
      volume: v.volume != null ? Number(v.volume) : undefined
    }))
    .filter(c => Number.isFinite(c.time) && Number.isFinite(c.close));
}

async function fetchWithTimeout(url: string, timeoutMs: number) {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(url, { signal: controller.signal, cache: "no-store" });
    return resp;
  } finally {
    clearTimeout(t);
  }
}

export async function getCandlesFromTwelveData(params: { symbol: string; interval: string; outputsize: number }): Promise<Candle[]> {
  const apiKey = process.env.TWELVEDATA_API_KEY;
  if (!apiKey || apiKey.includes("YOUR_KEY")) {
    throw new Error("Missing TWELVEDATA_API_KEY. Add it in Vercel Environment Variables or .env.local");
  }

  const baseUrl = process.env.TWELVEDATA_BASE_URL || "https://api.twelvedata.com";
  const timeoutMs = Number(process.env.FETCH_TIMEOUT_MS || "9000");

  const tdSymbol = normalizeSymbol(params.symbol);
  const url = new URL(`${baseUrl}/time_series`);
  url.searchParams.set("symbol", tdSymbol);
  url.searchParams.set("interval", params.interval);
  url.searchParams.set("outputsize", String(params.outputsize));
  url.searchParams.set("apikey", apiKey);

  const resp = await fetchWithTimeout(url.toString(), timeoutMs);
  const data = await resp.json();

  if (!resp.ok) {
    throw new Error(`TwelveData HTTP ${resp.status}: ${JSON.stringify(data)}`);
  }
  if (data.status === "error") {
    throw new Error(`TwelveData error: ${data.message || "unknown"}`);
  }

  // values are typically newest-first; we want oldest-first
  const values = Array.isArray(data.values) ? data.values.slice().reverse() : [];
  return toCandleArray(values);
}
