"use client";

import React from "react";
import { Character } from "@/types/story";

interface CharacterAvatarProps {
  character: Character;
  size?: "sm" | "md" | "lg";
}

export default function CharacterAvatar({ character, size = "md" }: CharacterAvatarProps) {
  const sizeClass =
    size === "sm" ? "w-11 h-11" : size === "lg" ? "w-24 h-24" : "w-16 h-16";

  if (character.customImageUrl) {
    return (
      <div
        className={`${sizeClass} relative rounded-2xl overflow-hidden border border-white/15 bg-navy-900 shrink-0 shadow-lg`}
      >
        <img
          src={character.customImageUrl}
          alt={character.name}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  const gradId = `grad-${character.id}-${size}`;
  const shineId = `shine-${character.id}-${size}`;

  const renderEyesAndMouth = () => {
    switch (character.expression) {
      case "angry":
        return (
          <>
            <circle cx="38" cy="48" r="7" fill="#fff" />
            <circle cx="62" cy="48" r="7" fill="#fff" />
            <circle cx="39" cy="49" r="3.8" fill="#111827" />
            <circle cx="61" cy="49" r="3.8" fill="#111827" />
            <circle cx="40.5" cy="47.2" r="1.4" fill="#fff" />
            <circle cx="62.5" cy="47.2" r="1.4" fill="#fff" />
            <path d="M29 38 L46 43" stroke="#1F2937" strokeWidth="4" strokeLinecap="round" />
            <path d="M71 38 L54 43" stroke="#1F2937" strokeWidth="4" strokeLinecap="round" />
            <path d="M40 68 Q50 60 60 68" stroke="#1F2937" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          </>
        );
      case "cool":
        return (
          <>
            <rect x="25" y="40" width="22" height="14" rx="5" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.5" />
            <rect x="53" y="40" width="22" height="14" rx="5" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.5" />
            <line x1="47" y1="45" x2="53" y2="45" stroke="#38BDF8" strokeWidth="2" />
            <line x1="29" y1="44" x2="35" y2="44" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.5" strokeLinecap="round" />
            <line x1="57" y1="44" x2="63" y2="44" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.5" strokeLinecap="round" />
            <path d="M40 64 Q52 72 62 62" stroke="#1F2937" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          </>
        );
      case "shocked":
        return (
          <>
            <circle cx="38" cy="47" r="8.5" fill="#fff" />
            <circle cx="62" cy="47" r="8.5" fill="#fff" />
            <circle cx="38" cy="47" r="3.5" fill="#111827" />
            <circle cx="62" cy="47" r="3.5" fill="#111827" />
            <circle cx="39.5" cy="45.2" r="1.4" fill="#fff" />
            <circle cx="63.5" cy="45.2" r="1.4" fill="#fff" />
            <ellipse cx="50" cy="67" rx="6" ry="8" fill="#1F2937" />
            <ellipse cx="50" cy="70" rx="3.5" ry="3" fill="#FB7185" />
          </>
        );
      case "smug":
        return (
          <>
            <circle cx="38" cy="48" r="7" fill="#fff" />
            <circle cx="62" cy="48" r="7" fill="#fff" />
            <circle cx="40" cy="48" r="3.8" fill="#111827" />
            <circle cx="64" cy="48" r="3.8" fill="#111827" />
            <path d="M30 43 L46 45" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
            <path d="M55 41 Q63 36 70 42" stroke="#1F2937" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M41 65 Q53 70 63 61" stroke="#1F2937" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          </>
        );
      case "dramatic":
        return (
          <>
            <circle cx="38" cy="48" r="8.5" fill="#fff" />
            <circle cx="62" cy="48" r="8.5" fill="#fff" />
            <circle cx="38" cy="49" r="5" fill="#111827" />
            <circle cx="62" cy="49" r="5" fill="#111827" />
            <circle cx="36" cy="46.5" r="2.2" fill="#fff" />
            <circle cx="60" cy="46.5" r="2.2" fill="#fff" />
            <circle cx="40.5" cy="51" r="1.2" fill="#fff" />
            <circle cx="64.5" cy="51" r="1.2" fill="#fff" />
            <path d="M42 68 Q50 61 58 68" stroke="#1F2937" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          </>
        );
      case "zen":
        return (
          <>
            <path d="M31 48 Q38 42 45 48" stroke="#1F2937" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M55 48 Q62 42 69 48" stroke="#1F2937" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <circle cx="30" cy="56" r="4" fill="#FB7185" fillOpacity="0.45" />
            <circle cx="70" cy="56" r="4" fill="#FB7185" fillOpacity="0.45" />
            <path d="M42 64 Q50 70 58 64" stroke="#1F2937" strokeWidth="3" fill="none" strokeLinecap="round" />
          </>
        );
      default:
        return (
          <>
            <circle cx="38" cy="48" r="7.5" fill="#fff" />
            <circle cx="62" cy="48" r="7.5" fill="#fff" />
            <circle cx="39" cy="48.5" r="4.2" fill="#111827" />
            <circle cx="63" cy="48.5" r="4.2" fill="#111827" />
            <circle cx="40.8" cy="46.5" r="1.7" fill="#fff" />
            <circle cx="64.8" cy="46.5" r="1.7" fill="#fff" />
            <circle cx="29" cy="57" r="4.2" fill="#FB7185" fillOpacity="0.45" />
            <circle cx="71" cy="57" r="4.2" fill="#FB7185" fillOpacity="0.45" />
            <path d="M38 62 Q50 74 62 62" stroke="#1F2937" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          </>
        );
    }
  };

  return (
    <div
      className={`${sizeClass} relative rounded-2xl overflow-hidden shrink-0 flex items-center justify-center bg-gradient-to-br from-navy-800 to-navy-950 border border-white/10 shadow-inner`}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full">
        <defs>
          <radialGradient id={gradId} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor={character.primaryColor} />
            <stop offset="100%" stopColor={character.secondaryColor} />
          </radialGradient>
          <radialGradient id={shineId} cx="30%" cy="25%" r="45%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Soft glow background */}
        <circle cx="50" cy="56" r="40" fill={character.primaryColor} fillOpacity="0.16" />

        {/* Stem / Leaf crown */}
        <path
          d="M50 18 Q54 8 64 11 Q60 20 50 20 Z"
          fill={character.accentColor}
        />
        <path
          d="M50 20 Q43 10 35 14 Q41 21 50 21 Z"
          fill={character.accentColor}
          fillOpacity="0.85"
        />

        {/* 3D Body */}
        <ellipse cx="50" cy="56" rx="35" ry="34" fill={`url(#${gradId})`} />
        <ellipse cx="50" cy="56" rx="35" ry="34" fill={`url(#${shineId})`} />

        {/* Glossy specular dot */}
        <ellipse
          cx="35"
          cy="34"
          rx="10"
          ry="5.5"
          transform="rotate(-25 35 34)"
          fill="#ffffff"
          fillOpacity="0.4"
        />

        {/* Face */}
        {renderEyesAndMouth()}
      </svg>
    </div>
  );
}
