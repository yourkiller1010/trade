import { NextResponse } from "next/server";
import { getCandlesFromTwelveData } from "../../../lib/providers/twelvedata";
import { generateSignal, type Mode } from "../../../lib/signals/engine";
import { toHeikinAshi } from "../../../lib/signals/heikinAshi";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const symbol = searchParams.get("symbol") || "EUR/USD";
    const interval = searchParams.get("interval") || "1min";
    const outputsize = Number(searchParams.get("outputsize") || "240");
    const mode = (searchParams.get("mode") || "BINARY_SAFE") as Mode;
    const ha = (searchParams.get("ha") || "1") === "1"; // default ON

    const raw = await getCandlesFromTwelveData({ symbol, interval, outputsize });
    const candles = ha ? toHeikinAshi(raw) : raw;

    const signal = generateSignal(candles, mode);
    return NextResponse.json({ symbol, interval, mode, ha, signal });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || String(e) }, { status: 500 });
  }
}
