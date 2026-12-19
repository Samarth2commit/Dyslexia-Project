"use client";

import React, { useEffect, useState } from "react";
import type { MascotMood } from "@/types/companion";

interface MascotAvatarProps {
  mood: MascotMood;
  size?: number;
  className?: string;
}

export function MascotAvatar({
  mood,
  size = 56,
  className = "",
}: MascotAvatarProps) {
  const [isLowWellbeing, setIsLowWellbeing] = useState(false);

  useEffect(() => {
    const syncWellbeing = () => {
      try {
        const wb = window.localStorage.getItem("ssc_wellbeing_mood");
        setIsLowWellbeing(wb === "rough" || wb === "low");
      } catch {
        setIsLowWellbeing(false);
      }
    };
    syncWellbeing();
    window.addEventListener("ssc-wellbeing-mood-change", syncWellbeing);
    window.addEventListener("storage", syncWellbeing);
    return () => {
      window.removeEventListener("ssc-wellbeing-mood-change", syncWellbeing);
      window.removeEventListener("storage", syncWellbeing);
    };
  }, []);

  const wrapperAnimation =
    mood === "celebrating"
      ? "animate-sparky-jump"
      : mood === "listening" || mood === "thinking"
      ? "animate-sparky-tilt"
      : isLowWellbeing
      ? "animate-sparky-calm-sway"
      : "animate-sparky-float";

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative inline-flex items-center justify-center select-none ${wrapperAnimation} ${className}`}
      aria-hidden="true"
    >
      {/* Listening soft glow ring */}
      {mood === "listening" && (
        <span className="absolute inset-0 rounded-full bg-[#FF8C69]/30 animate-ping" />
      )}

      {/* Celebrating pastel sparkles */}
      {mood === "celebrating" && (
        <>
          <span className="absolute -top-1 -left-1 text-xs animate-bounce">✨</span>
          <span className="absolute -top-1 -right-1 text-xs animate-bounce">⭐</span>
        </>
      )}

      {/* Thinking floating dots */}
      {mood === "thinking" && (
        <span className="absolute -top-2.5 right-0 rounded-full bg-white px-1.5 py-0.5 text-[9px] font-extrabold text-[#D95D39] shadow-xs border border-[#F0E8E0]">
          •••
        </span>
      )}

      <svg
        viewBox="0 0 80 80"
        className="w-full h-full drop-shadow-[0_4px_10px_rgba(255,140,105,0.25)]"
      >
        {/* Outer Body */}
        <circle cx="40" cy="42" r="30" fill="#FF8C69" />
        {/* Warm Cream Belly */}
        <ellipse cx="40" cy="52" rx="19" ry="16" fill="#FFF8F2" />

        {/* Cute Owl/Fox Ear Tufts */}
        <path d="M18 24 L25 11 L32 22 Z" fill="#FF8C69" />
        <path d="M62 24 L55 11 L48 22 Z" fill="#FF8C69" />
        <path d="M21 22 L25 14 L29 21 Z" fill="#FFD1B8" />
        <path d="M59 22 L55 14 L51 21 Z" fill="#FFD1B8" />

        {/* Little Wings */}
        <ellipse
          cx="11"
          cy="45"
          rx="5"
          ry="10"
          transform={mood === "celebrating" ? "rotate(-25 11 45)" : "rotate(12 11 45)"}
          fill="#F57C57"
        />
        <ellipse
          cx="69"
          cy="45"
          rx="5"
          ry="10"
          transform={mood === "celebrating" ? "rotate(25 69 45)" : "rotate(-12 69 45)"}
          fill="#F57C57"
        />

        {/* Eye Whites */}
        <circle cx="29" cy="36" r="8.5" fill="#FFFFFF" />
        <circle cx="51" cy="36" r="8.5" fill="#FFFFFF" />

        {/* Pupils / Expressions */}
        {mood === "celebrating" ? (
          <>
            <path
              d="M24 36 Q29 30 34 36"
              fill="none"
              stroke="#111827"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M46 36 Q51 30 56 36"
              fill="none"
              stroke="#111827"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </>
        ) : (
          <g className="animate-sparky-blink">
            <circle
              cx={mood === "thinking" ? 30.5 : 29}
              cy={mood === "thinking" ? 33.5 : 36}
              r={mood === "listening" ? 4.6 : 4}
              fill="#111827"
            />
            <circle
              cx={mood === "thinking" ? 52.5 : 51}
              cy={mood === "thinking" ? 33.5 : 36}
              r={mood === "listening" ? 4.6 : 4}
              fill="#111827"
            />
            <circle cx="27.5" cy="34.5" r="1.4" fill="#FFFFFF" />
            <circle cx="49.5" cy="34.5" r="1.4" fill="#FFFFFF" />
          </g>
        )}

        {/* Blush Cheeks */}
        <ellipse cx="21" cy="43" rx="4" ry="2.3" fill="#F9C5C8" opacity="0.85" />
        <ellipse cx="59" cy="43" rx="4" ry="2.3" fill="#F9C5C8" opacity="0.85" />

        {/* Beak / Mouth */}
        {mood === "explaining" ? (
          <ellipse
            cx="40"
            cy="44"
            rx="4.2"
            ry="3.6"
            fill="#F59E0B"
            className="animate-sparky-talk"
          />
        ) : mood === "encouraging" ? (
          <path
            d="M35 44 Q40 48 45 44"
            fill="none"
            stroke="#D97706"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        ) : (
          <polygon points="36,41 44,41 40,46" fill="#F59E0B" />
        )}

        {/* Encouraging Warm Heart Badge */}
        {mood === "encouraging" && (
          <circle cx="40" cy="57" r="4.5" fill="#F9C5C8" />
        )}
      </svg>
    </div>
  );
}
