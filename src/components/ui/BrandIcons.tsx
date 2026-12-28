"use client";

import React from "react";

export type PartyReactionType = "flame" | "heart" | "clap" | "shock" | "laugh";

export function ReactionSvg({
  type,
  className = "w-5 h-5",
}: {
  type: PartyReactionType;
  className?: string;
}) {
  switch (type) {
    case "flame":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12.5 2.5C12.5 2.5 17.5 6.8 17.5 12.2C17.5 15.8 15 19.5 12 19.5C9 19.5 6.5 16.8 6.5 13.5C6.5 11.4 7.7 9.6 8.8 8.4C8.9 10.1 9.9 11.2 10.7 11.2C10.7 8.4 11.7 5.2 12.5 2.5Z"
            fill="url(#flameGrad)"
            stroke="#C4B5FD"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M12 19.5C13.6 19.5 14.8 17.8 14.8 16C14.8 14.6 13.6 13.2 12.6 12.3C12 13.5 11.2 14.2 10.7 14.2C9.8 14.2 9.2 15.2 9.2 16.3C9.2 18.1 10.4 19.5 12 19.5Z"
            fill="#FDE68A"
          />
          <defs>
            <linearGradient id="flameGrad" x1="12" y1="2.5" x2="12" y2="19.5" gradientUnits="userSpaceOnUse">
              <stop stopColor="#A78BFA" />
              <stop offset="0.55" stopColor="#7C3AED" />
              <stop offset="1" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
        </svg>
      );
    case "heart":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 20.4C12 20.4 4 15.2 4 9.5C4 6.8 6.1 4.7 8.7 4.7C10.3 4.7 11.5 5.6 12 6.7C12.5 5.6 13.7 4.7 15.3 4.7C17.9 4.7 20 6.8 20 9.5C20 15.2 12 20.4 12 20.4Z"
            fill="#EC4899"
            stroke="#F9A8D4"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "clap":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M7.2 13.5L11.4 6.3C11.9 5.5 12.9 5.3 13.6 5.8C14.3 6.3 14.5 7.2 14.1 8L11.6 12.2L15.4 7.8C16 7.1 17 7.1 17.6 7.7C18.2 8.3 18.2 9.2 17.6 9.9L14.3 13.8L17.4 11.4C18.1 10.9 19 11.1 19.5 11.7C20 12.4 19.8 13.3 19.1 13.8L13.2 18.5C11.2 20.1 8.2 19.6 6.8 17.4C6.1 16.2 6.3 14.7 7.2 13.5Z"
            fill="#8B5CF6"
            stroke="#DDD6FE"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path d="M5 6L6.5 8.5M9 3.5L9.5 6.2M3.5 10.5L6.2 11" stroke="#A78BFA" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case "shock":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9" fill="#1E1B4B" stroke="#A78BFA" strokeWidth="1.5" />
          <circle cx="9" cy="9.5" r="1.2" fill="#F8FAFC" />
          <circle cx="15" cy="9.5" r="1.2" fill="#F8FAFC" />
          <ellipse cx="12" cy="15.2" rx="2.1" ry="2.8" fill="#7C3AED" stroke="#DDD6FE" strokeWidth="1.2" />
        </svg>
      );
    case "laugh":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9" fill="#2E1065" stroke="#C4B5FD" strokeWidth="1.5" />
          <path d="M7.5 10C8.2 9 9.5 9 10.2 10" stroke="#F8FAFC" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M13.8 10C14.5 9 15.8 9 16.5 10" stroke="#F8FAFC" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M8 13.5C8.9 16.2 11 17.2 12 17.2C13 17.2 15.1 16.2 16 13.5H8Z" fill="#A78BFA" stroke="#F8FAFC" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      );
  }
}

export function RankNumeralSvg({ rank }: { rank: number }) {
  return (
    <svg
      viewBox="0 0 110 140"
      className="h-28 w-20 sm:h-32 sm:w-24 select-none shrink-0"
      aria-label={`Rank ${rank}`}
    >
      <defs>
        <linearGradient id={`rankGrad-${rank}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(167, 139, 250, 0.9)" />
          <stop offset="100%" stopColor="rgba(124, 58, 237, 0.18)" />
        </linearGradient>
      </defs>
      <text
        x="54"
        y="122"
        textAnchor="middle"
        fill="#050507"
        stroke={`url(#rankGrad-${rank})`}
        strokeWidth="3.5"
        style={{
          fontFamily: "var(--font-outfit), sans-serif",
          fontWeight: 900,
          fontSize: rank >= 10 ? "88px" : "116px",
          letterSpacing: "-0.06em",
        }}
      >
        {rank}
      </text>
    </svg>
  );
}

export function EmptyStateSvg({ className = "w-24 h-24" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
      <rect x="14" y="24" width="92" height="64" rx="12" fill="#0C0C12" stroke="rgba(255,255,255,0.12)" strokeWidth="2" />
      <rect x="24" y="34" width="72" height="44" rx="6" fill="#050507" stroke="rgba(124,58,237,0.35)" strokeWidth="1.5" />
      <path d="M53 47L71 56L53 65V47Z" fill="#7C3AED" />
      <path d="M40 98H80" stroke="rgba(255,255,255,0.18)" strokeWidth="3" strokeLinecap="round" />
      <circle cx="92" cy="30" r="10" fill="#18122B" stroke="#7C3AED" strokeWidth="1.5" />
      <path d="M89 30H95M92 27V33" stroke="#C4B5FD" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function QualityTagSvg({ label = "4K UHD" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded border border-violet-500/40 bg-violet-500/15 px-1.5 py-0.5 font-mono-tech text-[10px] font-semibold tracking-wider text-violet-200">
      <svg viewBox="0 0 12 12" fill="none" className="h-2.5 w-2.5" aria-hidden="true">
        <rect x="1" y="2" width="10" height="8" rx="1.5" stroke="#A78BFA" strokeWidth="1.2" />
        <path d="M4.5 4.5L7.8 6L4.5 7.5V4.5Z" fill="#C4B5FD" />
      </svg>
      {label}
    </span>
  );
}

export function StreamixLogoMark({ className = "h-7 w-auto" }: { className?: string }) {
  const [failed, setFailed] = React.useState(false);

  if (!failed) {
    return (
      <img
        src="/brand/streamix-logo.png"
        alt="Streamix"
        onError={() => setFailed(true)}
        className={`${className} object-contain`}
      />
    );
  }

  return (
    <span className="inline-flex items-center gap-2 select-none">
      <svg viewBox="0 0 40 36" fill="none" className="h-7 w-8 shrink-0" aria-hidden="true">
        <path
          d="M22 3L6 13.5C4.5 14.5 4.5 16.5 6 17.5L18 25V19L11.5 15.5L22 9V3Z"
          fill="#F8FAFC"
        />
        <path
          d="M18 11L32 19.5C33.5 20.5 33.5 22.5 32 23.5L14 34L18 27L26.5 21.5L18 16.5V11Z"
          fill="#7C3AED"
        />
      </svg>
      <span className="font-display text-xl font-extrabold italic tracking-tight text-white">
        Stream<span className="text-violet-500">ix</span>
      </span>
    </span>
  );
}

export function StreamixIconMark({ className = "h-8 w-8" }: { className?: string }) {
  const [failed, setFailed] = React.useState(false);

  if (!failed) {
    return (
      <img
        src="/brand/streamix-icon.png"
        alt="Streamix"
        onError={() => setFailed(true)}
        className={`${className} object-contain`}
      />
    );
  }

  return (
    <svg viewBox="0 0 40 36" fill="none" className={className} aria-label="Streamix">
      <path
        d="M22 3L6 13.5C4.5 14.5 4.5 16.5 6 17.5L18 25V19L11.5 15.5L22 9V3Z"
        fill="#F8FAFC"
      />
      <path
        d="M18 11L32 19.5C33.5 20.5 33.5 22.5 32 23.5L14 34L18 27L26.5 21.5L18 16.5V11Z"
        fill="#7C3AED"
      />
    </svg>
  );
}
