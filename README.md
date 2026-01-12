# Mama Vercel Signal Lab (Next.js) — Premium UI + Signals (Paper-only)

This is a **Vercel-ready** Next.js app that generates **signals** (BUY/SELL/NO TRADE) using:
- **EMA 55 slope** (trend filter)
- **Pullback (2–3 small opposite candles)**
- **MACD histogram re-expansion** (momentum release)
- Strict **no-trade filters** (flat EMA, EMA-touch zone, doji/indecision, tiny candles)

> **No guaranteed win-rate**. This is a selective signal tool + chart UI.
> It does **NOT** auto-click / auto-trade on binary brokers (ToS/ban risk).

## Deploy to Vercel
1) Push this repo to GitHub
2) Import in Vercel
3) Add environment variable:
   - `TWELVEDATA_API_KEY` = your key
4) Deploy

## Run locally
```bash
npm install
cp .env.example .env.local
# put your key in .env.local
npm run dev
```

Open: http://localhost:3000

## API endpoints
- `/api/candles?symbol=EUR/USD&interval=1min&outputsize=200`
- `/api/signal?symbol=EUR/USD&interval=1min&outputsize=200`

## Notes
- Twelve Data free tier has limits. If you hit rate limit, reduce refresh frequency.
- Signals are computed on **closed candles** (not the current forming candle).


## One Man Army update
- Heikin Ashi toggle (default ON)
- Mode selector: Binary SAFE / Binary SCALP / Forex Swing
- Doji warnings
- Suggested expiry selector based on timeframe
- OTC labels + custom symbol input (provider dependent)
