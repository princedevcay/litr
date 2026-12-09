"use client";

import React, { useEffect, useState } from "react";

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

    const durationMs = 2100;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const ratio = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - ratio, 3);
      setProgress(Math.round(eased * 100));

      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setTimeout(() => setExiting(true), 180);
        setTimeout(() => setDone(true), 560);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  if (done) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Litr"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#060F1D] px-6 transition-opacity duration-400 ${
        exiting ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      style={{
        backgroundImage:
          "radial-gradient(circle at 50% 45%, rgba(14,165,233,0.14), #060F1D 60%)",
      }}
    >
      {/* Centered Animated Logo + Tight Horizontal Lockup */}
      <div className="flex flex-col items-center text-center">
        <div className="relative inline-flex items-center gap-2">
          {/* Expanding liquid ripple rings centered on droplet */}
          <div className="relative flex items-center justify-center h-16 w-16">
            <span className="litr-anim-ripple absolute h-14 w-14 rounded-full border border-sky-400/35" />
            <span
              className="litr-anim-ripple absolute h-14 w-14 rounded-full border border-amber-400/25"
              style={{ animationDelay: "0.7s" }}
            />

            {/* Animated Split Droplet SVG */}
            <svg
              width={56}
              height={56}
              viewBox="0 0 40 40"
              fill="none"
              aria-hidden="true"
              className="litr-anim-float relative z-10 drop-shadow-[0_8px_22px_rgba(14,165,233,0.35)]"
            >
              <defs>
                <linearGradient id="splash-cyan" x1="10" y1="3" x2="21" y2="37" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#67E8F9" />
                  <stop offset="50%" stopColor="#0EA5E9" />
                  <stop offset="100%" stopColor="#0369A1" />
                </linearGradient>
                <linearGradient id="splash-amber" x1="25" y1="14" x2="27" y2="36" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FDE047" />
                  <stop offset="52%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#EA580C" />
                </linearGradient>
              </defs>

              <g className="litr-anim-cyan">
                <path
                  d="M19 2.5C13.2 11.2 7 18.2 7 25.2C7 31.9 12.1 36.8 18.8 36.8C16.1 34.4 14.6 31.1 14.9 27.1C15.3 21.9 18.9 17.5 23.6 12.9C22 9.4 20.5 5.9 19 2.5Z"
                  fill="url(#splash-cyan)"
                />
                <path
                  d="M13.6 17.4C11.1 21.1 10.1 24.4 10.7 28.2C11.1 30.5 12.2 32.1 13.4 33.1C11.8 29.8 11.7 25.1 13.6 17.4Z"
                  fill="#BAE6FD"
                  fillOpacity={0.38}
                />
              </g>

              <g className="litr-anim-amber">
                <path
                  d="M26.4 14.2C22.4 18.9 18.6 23.1 18.6 28.1C18.6 32.8 21.8 36.4 26 36.4C30.4 36.4 33.6 32.7 33.6 27.9C33.6 22.7 29.5 18 26.4 14.2Z"
                  fill="url(#splash-amber)"
                />
                <path
                  d="M26.2 21.4C24.5 24 23.1 26.5 23.3 29.3C23.5 31.6 24.9 33.1 26.6 33.2C28.4 33.3 29.7 31.6 29.6 29.2C29.5 26.5 27.9 23.9 26.2 21.4Z"
                  fill="#FEF08A"
                  fillOpacity={0.5}
                />
              </g>
            </svg>
          </div>

          <h1 className="litr-anim-wordmark text-5xl font-extrabold tracking-tight text-slate-50 leading-none">
            Litr
          </h1>
        </div>

        <p className="litr-anim-wordmark mt-2 text-[11px] font-medium tracking-[0.22em] text-slate-400 uppercase">
          Every drop counts
        </p>
      </div>

      {/* Minimal Progress Bar */}
      <div className="mt-12 w-56 space-y-2">
        <div className="h-1 w-full overflow-hidden rounded-full bg-[#13233A]">
          <div
            className="h-full rounded-full transition-[width] duration-75"
            style={{
              width: `${progress}%`,
              backgroundImage: "linear-gradient(90deg, #0EA5E9 0%, #22D3EE 65%, #F59E0B 100%)",
            }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] text-slate-500">
          <span>Loading</span>
          <span className="tabular-nums text-sky-300/90 font-semibold">{progress}%</span>
        </div>
      </div>
    </div>
  );
}
