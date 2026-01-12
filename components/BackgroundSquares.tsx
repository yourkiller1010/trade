"use client";

import React, { useMemo } from "react";

type Sq = { left: string; top: string; dur: string; dx: string; size: number; delay: string };

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

export default function BackgroundSquares() {
  const squares = useMemo<Sq[]>(() => {
    const n = 44;
    const out: Sq[] = [];
    for (let i = 0; i < n; i++) {
      const size = Math.round(rand(10, 26));
      out.push({
        left: `${rand(0, 100).toFixed(2)}%`,
        top: `${rand(0, 100).toFixed(2)}%`,
        dur: `${rand(7, 16).toFixed(2)}s`,
        dx: `${rand(-70, 70).toFixed(2)}px`,
        delay: `${rand(-16, 0).toFixed(2)}s`,
        size
      });
    }
    return out;
  }, []);

  return (
    <div className="bgSquares" aria-hidden="true">
      <div className="floaters">
        {squares.map((s, idx) => (
          <div
            key={idx}
            className="square"
            style={{
              left: s.left,
              width: s.size,
              height: s.size,
              ["--dur" as any]: s.dur,
              ["--dx" as any]: s.dx,
              animationDelay: s.delay
            }}
          />
        ))}
      </div>
    </div>
  );
}
