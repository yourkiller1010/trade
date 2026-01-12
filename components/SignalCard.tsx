import React from "react";
import type { Signal } from "../lib/signals/engine";

function cls(action: Signal["action"]) {
  if (action === "BUY") return "badge buy";
  if (action === "SELL") return "badge sell";
  return "badge none";
}

export default function SignalCard({ signal }: { signal: Signal | null }) {
  if (!signal) {
    return (
      <div className="card">
        <div className="small">Loading signal…</div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="panelTitle">One Man Army — Signal</div>
      <div className={cls(signal.action)}>
        <span className="dot" />
        <span>{signal.action === "NONE" ? "NO TRADE" : signal.action}</span>
      </div>
      <div className="small">
        Confidence: <b>{signal.confidence}%</b>
      </div>
      <div className="hr" />
      <div className="reason">{signal.reason}</div>
      <div className="hr" />
      <div className="small">
        <b>Paper-only.</b> No strategy is guaranteed. This tool is for signals + discipline.
      </div>
    </div>
  );
}
