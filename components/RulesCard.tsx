import React from "react";

export default function RulesCard() {
  return (
    <div className="card">
      <div className="panelTitle">One Man Army — Core Rules</div>
      <div className="small">Default is <b>Heikin Ashi</b> mode for smoother price action.</div>
      <div className="hr" />
      <ul className="small" style={{ margin: 0, paddingLeft: 16, lineHeight: 1.65 }}>
        <li><b>Trend:</b> EMA55 slope must be clear (flat EMA = skip).</li>
        <li><b>Zone:</b> Avoid EMA-touch zone (coin flip zone).</li>
        <li><b>Pullback:</b> Wait 2–3 small opposite HA candles.</li>
        <li><b>Confirm:</b> Strong confirmation candle required.</li>
        <li><b>Momentum:</b> MACD histogram re-expands in trend direction.</li>
        <li><b>Doji warning:</b> Indecision candle = wait/protect/skip.</li>
      </ul>
      <div className="hr" />
      <div className="small">
        Best binary chance = <span className="kbd">Binary SAFE</span> + patience (NO TRADE is a valid signal).
      </div>
    </div>
  );
}
