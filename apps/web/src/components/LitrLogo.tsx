import React from "react";

interface LitrLogoProps {
  size?: number;
  showSubtitle?: boolean;
}

export function LitrLogo({ size = 32, showSubtitle = false }: LitrLogoProps) {
  return (
    <div className="inline-flex items-center gap-1.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="litr-cyan" x1="10" y1="3" x2="21" y2="37" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#67E8F9" />
            <stop offset="50%" stopColor="#0EA5E9" />
            <stop offset="100%" stopColor="#0369A1" />
          </linearGradient>
          <linearGradient id="litr-amber" x1="25" y1="14" x2="27" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="52%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
        </defs>
        <path
          d="M19 2.5C13.2 11.2 7 18.2 7 25.2C7 31.9 12.1 36.8 18.8 36.8C16.1 34.4 14.6 31.1 14.9 27.1C15.3 21.9 18.9 17.5 23.6 12.9C22 9.4 20.5 5.9 19 2.5Z"
          fill="url(#litr-cyan)"
        />
        <path
          d="M13.6 17.4C11.1 21.1 10.1 24.4 10.7 28.2C11.1 30.5 12.2 32.1 13.4 33.1C11.8 29.8 11.7 25.1 13.6 17.4Z"
          fill="#BAE6FD"
          fillOpacity={0.35}
        />
        <path
          d="M26.4 14.2C22.4 18.9 18.6 23.1 18.6 28.1C18.6 32.8 21.8 36.4 26 36.4C30.4 36.4 33.6 32.7 33.6 27.9C33.6 22.7 29.5 18 26.4 14.2Z"
          fill="url(#litr-amber)"
        />
        <path
          d="M26.2 21.4C24.5 24 23.1 26.5 23.3 29.3C23.5 31.6 24.9 33.1 26.6 33.2C28.4 33.3 29.7 31.6 29.6 29.2C29.5 26.5 27.9 23.9 26.2 21.4Z"
          fill="#FEF08A"
          fillOpacity={0.45}
        />
      </svg>
      <div className="flex flex-col leading-none">
        <span className="text-xl font-bold tracking-tight text-slate-50">Litr</span>
        {showSubtitle && (
          <span className="mt-0.5 text-[9px] font-medium tracking-[0.12em] text-slate-400 uppercase">
            Fuel Station Management
          </span>
        )}
      </div>
    </div>
  );
}
