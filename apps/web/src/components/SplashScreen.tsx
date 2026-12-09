"use client";

import React, { useEffect, useState } from "react";
import { LitrLogo } from "./LitrLogo";

const STAGES = [
  { threshold: 0, label: "Connecting forecourt telemetry…" },
  { threshold: 30, label: "Syncing underground tank ATG & dips…" },
  { threshold: 62, label: "Verifying shift ledger & loss prevention…" },
  { threshold: 88, label: "Ready — launching Litr command center" },
];

export function SplashScreen() {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setProgress(100);
      const t = setTimeout(() => setDone(true), 250);
      return () => clearTimeout(t);
    }

    const durationMs = 2000;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / durationMs);
      // Ease-out cubic for smooth natural deceleration near 100%
      const eased = 1 - Math.pow(1 - ratio, 3);
      const nextVal = Math.round(eased * 100);
      setProgress(nextVal);

      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setTimeout(() => setExiting(true), 180);
        setTimeout(() => setDone(true), 580);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  if (done) return null;

  const activeStage =
    [...STAGES].reverse().find((s) => progress >= s.threshold) ?? STAGES[0];

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Litr Fuel Station Management"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#060F1D] px-6 transition-opacity duration-400 ${
        exiting ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      style={{
        backgroundImage:
          "radial-gradient(circle at 50% 40%, rgba(14,165,233,0.16), rgba(6,15,29,0.98) 62%)",
      }}
    >
      {/* Ambient Cyan/Amber Glow Ring */}
      <div className="relative flex flex-col items-center text-center max-w-md w-full">
        <div className="relative mb-6 flex items-center justify-center">
          <div className="absolute h-28 w-28 rounded-full bg-sky-500/20 blur-2xl animate-pulse" />
          <div className="absolute h-20 w-20 rounded-full bg-amber-500/15 blur-xl animate-pulse" />
          <div className="relative rounded-3xl border border-[#1E3350] bg-[#0B1728]/90 px-7 py-5 shadow-2xl">
            <LitrLogo size={48} showSubtitle />
          </div>
        </div>

        <p className="text-sm sm:text-base font-medium text-slate-200 leading-relaxed">
          Every drop counts. Every sale matters.
        </p>
        <p className="mt-1 text-xs sm:text-sm text-slate-400">
          Every loss must be accounted for — multi-station fuel operations, stock reconciliation &amp; loss prevention.
        </p>

        {/* Progress Track */}
        <div className="mt-8 w-full max-w-sm space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 font-medium">{activeStage.label}</span>
            <span className="font-bold text-sky-300 tabular-nums">{progress}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#101E33] border border-[#1E3350]">
            <div
              className="h-full rounded-full transition-[width] duration-75"
              style={{
                width: `${progress}%`,
                backgroundImage:
                  "linear-gradient(90deg, #0284C7 0%, #22D3EE 65%, #F59E0B 100%)",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
