"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Sparkles, Sliders } from "lucide-react";
import { DiagramType, SimulationType } from "@/data/science1-data";

function useRafPhase(isPlaying: boolean, speed = 1): number {
  const [phase, setPhase] = useState(0);
  const lastRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isPlaying) {
      lastRef.current = null;
      return;
    }
    let rafId = 0;
    const tick = (now: number) => {
      if (lastRef.current !== null) {
        const dt = Math.min(0.05, (now - lastRef.current) / 1000);
        setPhase((prev) => (prev + dt * speed) % 1000);
      }
      lastRef.current = now;
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying, speed]);

  return phase;
}

interface InteractiveModelProps {
  diagramType: DiagramType;
  diagramTitle: string;
  diagramCaption: string;
  simulationType: SimulationType;
  simulationTitle: string;
}

function TextbookDiagramSVG({ type, isPlaying }: { type: DiagramType; isPlaying: boolean }) {
  const phase = useRafPhase(isPlaying, 1);
  const t01 = (phase % 3) / 3;
  const appleY = 30 + t01 * t01 * 56;
  const orbitAngle = (phase * 0.6) % (Math.PI * 2);
  const planetX = 180 + Math.cos(orbitAngle) * 130;
  const planetY = 95 + Math.sin(orbitAngle) * 62;
  const stoneX = 150 + Math.cos(orbitAngle) * 58;
  const stoneY = 95 + Math.sin(orbitAngle) * 58;
  const dashOffset = -(phase * 28) % 40;

  switch (type) {
    case "gravitation-apple-moon":
    case "tides-earth-moon":
      return (
        <svg viewBox="0 0 360 205" className="w-full h-52">
          <rect width="360" height="205" rx="20" fill="#EFF6FF" />
          <ellipse
            cx="165"
            cy="108"
            rx="125"
            ry="72"
            fill="none"
            stroke="#93C5FD"
            strokeWidth="2"
            strokeDasharray="6 4"
            strokeDashoffset={dashOffset}
          />
          <g transform="translate(165, 108)">
            <line x1="-14" y1="-58" x2="14" y2="58" stroke="#1E3A8A" strokeWidth="2" strokeDasharray="3 3" />
            <circle cx="0" cy="0" r="38" fill="#60A5FA" />
            <g transform={`rotate(${isPlaying ? (phase * 36) % 360 : 0})`}>
              <path d="M-22 -14 Q0 -26 20 -6 Q12 18 -18 14 Z" fill="#34D399" opacity="0.9" />
            </g>
            <path d="M-16 -46 Q0 -54 16 -46" fill="none" stroke="#1E3A8A" strokeWidth="2" />
            <polygon points="16,-46 10,-50 11,-42" fill="#1E3A8A" />
            <text x="0" y="54" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E3A8A">
              Earth (Axial Rotation)
            </text>
          </g>
          <g transform={`translate(${165 + Math.cos(orbitAngle) * 125}, ${108 + Math.sin(orbitAngle) * 72})`}>
            <circle cx="0" cy="0" r="14" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
            <text x="0" y="25" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">
              Moon
            </text>
          </g>
          {/* Animated Falling Apple + Velocity Vector */}
          <line x1="54" y1="30" x2="54" y2="96" stroke="#FCA5A5" strokeWidth="2" strokeDasharray="4 3" />
          <circle cx="54" cy={appleY} r="6.5" fill="#EF4444" />
          <line x1="54" y1={appleY + 6} x2="54" y2={appleY + 14 + t01 * 12} stroke="#DC2626" strokeWidth="2.5" />
          <polygon points={`54,${appleY + 18 + t01 * 12} 50,${appleY + 11 + t01 * 12} 58,${appleY + 11 + t01 * 12}`} fill="#DC2626" />
          <text x="66" y="42" fontSize="10" fontWeight="700" fill="#991B1B">
            Free Fall (v = gt)
          </text>
        </svg>
      );

    case "circular-tangent":
      return (
        <svg viewBox="0 0 360 190" className="w-full h-48">
          <rect width="360" height="190" rx="20" fill="#FFFDF7" />
          <circle cx="150" cy="95" r="58" fill="none" stroke="#93C5FD" strokeWidth="2.5" strokeDasharray="6 4" strokeDashoffset={dashOffset} />
          <circle cx="150" cy="95" r="8" fill="#FF8C69" />
          <text x="150" y="118" textAnchor="middle" fontSize="10" fontWeight="700" fill="#9A3412">
            Centre
          </text>
          <line x1={stoneX} y1={stoneY} x2="150" y2="95" stroke="#EF4444" strokeWidth="2.5" />
          <line
            x1={stoneX}
            y1={stoneY}
            x2={stoneX - Math.sin(orbitAngle) * 44}
            y2={stoneY + Math.cos(orbitAngle) * 44}
            stroke="#10B981"
            strokeWidth="2.5"
          />
          <circle cx={stoneX} cy={stoneY} r="9" fill="#374151" />
          <text x="275" y="34" textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857">
            Tangent Velocity (Green)
          </text>
          <text x="275" y="50" textAnchor="middle" fontSize="10" fontWeight="700" fill="#DC2626">
            Centripetal Force (Red)
          </text>
        </svg>
      );

    case "kepler-ellipse":
      return (
        <svg viewBox="0 0 360 190" className="w-full h-48">
          <rect width="360" height="190" rx="20" fill="#F8FAFC" />
          <ellipse cx="180" cy="95" rx="130" ry="62" fill="none" stroke="#64748B" strokeWidth="2.5" />
          <path d="M115 95 L55 72 A130 62 0 0 0 55 118 Z" fill="#93C5FD" opacity={0.45 + 0.25 * Math.sin(phase * 2)} />
          <path d="M115 95 L292 66 A130 62 0 0 1 298 112 Z" fill="#93C5FD" opacity={0.45 + 0.25 * Math.cos(phase * 2)} />
          <line x1="115" y1="95" x2={planetX} y2={planetY} stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="4 3" />
          <circle cx="115" cy="95" r="14" fill="#F59E0B" />
          <text x="115" y="122" textAnchor="middle" fontSize="10" fontWeight="700" fill="#B45309">
            Sun (Focus)
          </text>
          <circle cx={planetX} cy={planetY} r="7.5" fill="#2563EB" />
          <text x="245" y="170" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E40AF">
            Area 1 = Area 2 in equal time
          </text>
        </svg>
      );

    case "universal-gravitation":
    case "free-fall":
      return (
        <svg viewBox="0 0 360 190" className="w-full h-48">
          <rect width="360" height="190" rx="20" fill="#F0FDF4" />
          <line x1="124" y1="90" x2="230" y2="90" stroke="#374151" strokeWidth="2" strokeDasharray="5 4" strokeDashoffset={dashOffset} />
          <circle cx={140 + ((phase * 40) % 75)} cy="90" r="4" fill="#2563EB" />
          <circle cx={220 - ((phase * 40) % 75)} cy="90" r="4" fill="#059669" />
          <circle cx="95" cy="90" r="24" fill="#3B82F6" />
          <text x="95" y="94" textAnchor="middle" fontSize="12" fontWeight="700" fill="#FFF">
            m₁
          </text>
          <circle cx="265" cy="90" r="30" fill="#10B981" />
          <text x="265" y="94" textAnchor="middle" fontSize="12" fontWeight="700" fill="#FFF">
            m₂
          </text>
          <text x="177" y="75" textAnchor="middle" fontSize="11" fontWeight="700" fill="#111827">
            d (distance)
          </text>
          <text x="180" y="152" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1E3A8A">
            F = G · m₁ · m₂ / d²
          </text>
        </svg>
      );

    case "periodic-triads":
    case "modern-periodic-blocks":
    case "periodic-trends":
      return (
        <svg viewBox="0 0 360 190" className="w-full h-48">
          <rect width="360" height="190" rx="20" fill="#F0FDFA" />
          {/* s-block */}
          <rect x="28" y="45" width="44" height="105" rx="8" fill="#99F6E4" stroke="#0D9488" strokeWidth="1.5" />
          <text x="50" y="102" textAnchor="middle" fontSize="11" fontWeight="700" fill="#115E59">
            s-block
          </text>
          {/* d-block */}
          <rect x="78" y="75" width="136" height="75" rx="8" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" />
          <text x="146" y="116" textAnchor="middle" fontSize="11" fontWeight="700" fill="#92400E">
            d-block (Transition)
          </text>
          {/* p-block */}
          <rect x="220" y="45" width="112" height="105" rx="8" fill="#BFDBFE" stroke="#2563EB" strokeWidth="1.5" />
          <text x="276" y="102" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E40AF">
            p-block
          </text>
          {/* Trend arrow */}
          <line x1="40" y1="26" x2="310" y2="26" stroke="#DC2626" strokeWidth="2.5" />
          <polygon points="315,26 305,21 305,31" fill="#DC2626" />
          <text x="175" y="18" textAnchor="middle" fontSize="10" fontWeight="700" fill="#991B1B">
            Radius ↓ | Electronegativity ↑ | Nonmetallic ↑
          </text>
        </svg>
      );

    case "heat-phase-graph": {
      const tracerT = (phase * 0.35) % 1;
      const tracerX =
        tracerT < 0.33
          ? 50 + (tracerT / 0.33) * 70
          : tracerT < 0.66
          ? 120 + ((tracerT - 0.33) / 0.33) * 100
          : 220 + ((tracerT - 0.66) / 0.34) * 90;
      const tracerY =
        tracerT < 0.33
          ? 145
          : tracerT < 0.66
          ? 145 - ((tracerT - 0.33) / 0.33) * 90
          : 55;
      const vibAmp = tracerT < 0.33 ? 1.5 : tracerT < 0.66 ? 3.5 : 6;
      return (
        <svg viewBox="0 0 360 190" className="w-full h-48">
          <rect width="360" height="190" rx="20" fill="#FFF7ED" />
          <line x1="45" y1="22" x2="45" y2="155" stroke="#374151" strokeWidth="2" />
          <line x1="45" y1="155" x2="330" y2="155" stroke="#374151" strokeWidth="2" />
          <polyline
            points="50,145 120,145 220,55 310,55"
            fill="none"
            stroke="#EA580C"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle cx={tracerX} cy={tracerY} r="6.5" fill="#DC2626" stroke="#FFFFFF" strokeWidth="2" />
          {/* Live Molecular Vibration Indicator */}
          <g transform="translate(278, 108)">
            <rect x="-26" y="-22" width="52" height="44" rx="10" fill="#FFFFFF" stroke="#FDBA74" strokeWidth="1.5" />
            {[0, 1, 2, 3].map((idx) => (
              <circle
                key={idx}
                cx={-10 + (idx % 2) * 20 + Math.sin(phase * (4 + idx) + idx) * vibAmp}
                cy={-8 + Math.floor(idx / 2) * 16 + Math.cos(phase * (5 + idx) + idx) * vibAmp}
                r="4"
                fill={tracerT < 0.33 ? "#2563EB" : tracerT < 0.66 ? "#EA580C" : "#DC2626"}
              />
            ))}
          </g>
          <text x="85" y="137" textAnchor="middle" fontSize="10" fontWeight="700" fill="#9A3412">
            AB: Melting 0°C
          </text>
          <text x="175" y="92" fontSize="10" fontWeight="700" fill="#1E40AF">
            BC: Heating
          </text>
          <text x="265" y="45" textAnchor="middle" fontSize="10" fontWeight="700" fill="#9A3412">
            CD: Boiling 100°C
          </text>
          <text x="185" y="175" textAnchor="middle" fontSize="10" fontWeight="700" fill="#4B5563">
            Time (Minutes) →
          </text>
        </svg>
      );
    }

    case "anomalous-water":
    case "regelation-wire":
    case "calorimeter-exchange":
      return (
        <svg viewBox="0 0 360 190" className="w-full h-48">
          <rect width="360" height="190" rx="20" fill="#EFF6FF" />
          <line x1="50" y1="25" x2="50" y2="150" stroke="#374151" strokeWidth="2" />
          <line x1="50" y1="150" x2="320" y2="150" stroke="#374151" strokeWidth="2" />
          {/* U-curve dipping at 4°C */}
          <path d="M60 55 Q150 165 300 48" fill="none" stroke="#2563EB" strokeWidth="3.5" />
          <circle cx="165" cy="112" r="5" fill="#DC2626" />
          <line x1="165" y1="112" x2="165" y2="150" stroke="#DC2626" strokeDasharray="3 3" />
          <text x="165" y="166" textAnchor="middle" fontSize="11" fontWeight="700" fill="#DC2626">
            4°C (Min Volume / Max Density)
          </text>
        </svg>
      );

    case "prism-dispersion":
      return (
        <svg viewBox="0 0 360 190" className="w-full h-48">
          <rect width="360" height="190" rx="20" fill="#F8FAFC" />
          <polygon points="160,30 100,150 220,150" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.5" />
          <line x1="25" y1="110" x2="128" y2="92" stroke="#F59E0B" strokeWidth="4" />
          <text x="65" y="88" fontSize="10" fontWeight="700" fill="#B45309">
            White Light
          </text>
          {/* Spectrum */}
          <line x1="190" y1="88" x2="320" y2="75" stroke="#EF4444" strokeWidth="3" />
          <line x1="192" y1="94" x2="320" y2="90" stroke="#F97316" strokeWidth="3" />
          <line x1="194" y1="100" x2="320" y2="105" stroke="#EAB308" strokeWidth="3" />
          <line x1="196" y1="106" x2="320" y2="120" stroke="#22C55E" strokeWidth="3" />
          <line x1="198" y1="112" x2="320" y2="135" stroke="#3B82F6" strokeWidth="3" />
          <line x1="200" y1="118" x2="320" y2="150" stroke="#8B5CF6" strokeWidth="3" />
          <text x="332" y="80" fontSize="9" fontWeight="700" fill="#DC2626">R</text>
          <text x="332" y="152" fontSize="9" fontWeight="700" fill="#6D28D9">V</text>
        </svg>
      );

    case "convex-ray-diagram":
    case "eye-defects":
      return (
        <svg viewBox="0 0 360 190" className="w-full h-48">
          <rect width="360" height="190" rx="20" fill="#F5F3FF" />
          <line x1="20" y1="95" x2="340" y2="95" stroke="#6B7280" strokeWidth="1.5" />
          {/* Convex lens */}
          <ellipse cx="180" cy="95" rx="12" ry="62" fill="#DDD6FE" stroke="#7C3AED" strokeWidth="2" />
          {/* Object */}
          <line x1="70" y1="95" x2="70" y2="52" stroke="#111827" strokeWidth="3" />
          <polygon points="70,46 65,55 75,55" fill="#111827" />
          {/* Rays */}
          <polyline points="70,48 180,48 290,142" fill="none" stroke="#EF4444" strokeWidth="2" />
          <line x1="70" y1="48" x2="290" y2="142" stroke="#2563EB" strokeWidth="2" />
          {/* Inverted Image */}
          <line x1="290" y1="95" x2="290" y2="142" stroke="#059669" strokeWidth="3" />
          <text x="120" y="110" fontSize="10" fontWeight="700" fill="#4B5563">F₁</text>
          <text x="235" y="110" fontSize="10" fontWeight="700" fill="#4B5563">F₂</text>
        </svg>
      );

    case "solenoid-field":
    case "electric-motor":
    case "joule-heating":
    case "ac-dc-wave":
      return (
        <svg viewBox="0 0 360 190" className="w-full h-48">
          <rect width="360" height="190" rx="20" fill="#FEFCE8" />
          {/* Solenoid loops */}
          {[110, 130, 150, 170, 190, 210, 230].map((x) => (
            <ellipse
              key={x}
              cx={x}
              cy="95"
              rx="8"
              ry="28"
              fill="none"
              stroke="#D97706"
              strokeWidth="2.5"
            />
          ))}
          <line x1="60" y1="95" x2="300" y2="95" stroke="#2563EB" strokeWidth="2" />
          <line x1="75" y1="80" x2="285" y2="80" stroke="#2563EB" strokeWidth="1.5" strokeDasharray="4 3" />
          <line x1="75" y1="110" x2="285" y2="110" stroke="#2563EB" strokeWidth="1.5" strokeDasharray="4 3" />
          <text x="62" y="145" fontSize="11" fontWeight="700" fill="#1E40AF">S Pole</text>
          <text x="268" y="145" fontSize="11" fontWeight="700" fill="#DC2626">N Pole</text>
        </svg>
      );

    case "math-step-flow": {
      const activeStep = Math.floor(phase * 0.8) % 3;
      return (
        <svg viewBox="0 0 360 190" className="w-full h-48">
          <rect width="360" height="190" rx="20" fill="#F3F5F8" />
          <rect x="20" y="65" width="90" height="60" rx="14" fill={activeStep === 0 ? "#DBEAFE" : "#FFFFFF"} stroke="#355C7D" strokeWidth={activeStep === 0 ? 3 : 2} />
          <text x="65" y="91" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1F2A3A">1. Given</text>
          <text x="65" y="108" textAnchor="middle" fontSize="10" fill="#516075">Identify values</text>
          <line x1="112" y1="95" x2="132" y2="95" stroke="#355C7D" strokeWidth="2.5" strokeDasharray="4 3" strokeDashoffset={dashOffset} />
          <rect x="135" y="65" width="90" height="60" rx="14" fill={activeStep === 1 ? "#DBEAFE" : "#E4EDF4"} stroke="#355C7D" strokeWidth={activeStep === 1 ? 3 : 2} />
          <text x="180" y="91" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1F2A3A">2. Formula</text>
          <text x="180" y="108" textAnchor="middle" fontSize="10" fill="#26435C">Substitute</text>
          <line x1="227" y1="95" x2="247" y2="95" stroke="#355C7D" strokeWidth="2.5" strokeDasharray="4 3" strokeDashoffset={dashOffset} />
          <rect x="250" y="65" width="90" height="60" rx="14" fill={activeStep === 2 ? "#1E40AF" : "#355C7D"} />
          <text x="295" y="91" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">3. Answer</text>
          <text x="295" y="108" textAnchor="middle" fontSize="10" fill="#E4EDF4">With units</text>
        </svg>
      );
    }

    case "algebra-linear-graph": {
      const pulseR = 6 + Math.sin(phase * 3) * 2.5;
      return (
        <svg viewBox="0 0 360 190" className="w-full h-48">
          <rect width="360" height="190" rx="20" fill="#F8FAFC" />
          <line x1="40" y1="95" x2="320" y2="95" stroke="#CBD5E1" strokeWidth="1.5" />
          <line x1="180" y1="20" x2="180" y2="170" stroke="#CBD5E1" strokeWidth="1.5" />
          <line x1="70" y1="150" x2="290" y2="40" stroke="#2563EB" strokeWidth="3" strokeDasharray="6 4" strokeDashoffset={dashOffset} />
          <line x1="70" y1="45" x2="290" y2="155" stroke="#059669" strokeWidth="3" strokeDasharray="6 4" strokeDashoffset={-dashOffset} />
          <circle cx="185" cy="92.5" r={pulseR + 5} fill="#F59E0B" opacity="0.28" />
          <circle cx="185" cy="92.5" r="5.5" fill="#D97706" stroke="#FFFFFF" strokeWidth="2" />
          <text x="242" y="82" fontSize="10" fontWeight="700" fill="#B45309">Solution (x, y)</text>
          <text x="95" y="38" fontSize="9.5" fontWeight="700" fill="#059669">Line 2</text>
          <text x="265" y="38" fontSize="9.5" fontWeight="700" fill="#2563EB">Line 1</text>
        </svg>
      );
    }

    case "algebra-quadratic-parabola": {
      const u = (phase * 0.5) % 1;
      const px = 85 + u * 190;
      const normX = (px - 180) / 55;
      const py = 148 - normX * normX * 32;
      return (
        <svg viewBox="0 0 360 190" className="w-full h-48">
          <rect width="360" height="190" rx="20" fill="#EFF6FF" />
          <line x1="40" y1="125" x2="320" y2="125" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="180" y1="20" x2="180" y2="170" stroke="#94A3B8" strokeWidth="1.5" />
          <path d="M 85 45 Q 180 250 275 45" fill="none" stroke="#2563EB" strokeWidth="3.5" />
          <circle cx="133" cy="125" r="4.5" fill="#059669" />
          <circle cx="227" cy="125" r="4.5" fill="#059669" />
          <circle cx={px} cy={py} r="6" fill="#EA580C" stroke="#FFFFFF" strokeWidth="2" />
          <text x="180" y="168" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E3A8A">
            y = ax² + bx + c (Parabola &amp; Roots)
          </text>
        </svg>
      );
    }

    case "algebra-ap-jumps": {
      const hopStep = Math.floor(phase * 1.1) % 4;
      const startX = 60 + hopStep * 65;
      return (
        <svg viewBox="0 0 360 190" className="w-full h-48">
          <rect width="360" height="190" rx="20" fill="#F0FDF4" />
          <line x1="35" y1="125" x2="325" y2="125" stroke="#374151" strokeWidth="2.5" />
          {[0, 1, 2, 3, 4].map((i) => {
            const cx = 60 + i * 65;
            return (
              <g key={i}>
                <circle cx={cx} cy="125" r={i === hopStep + 1 ? 7 : 5} fill={i <= hopStep + 1 ? "#059669" : "#94A3B8"} />
                <text x={cx} y="148" textAnchor="middle" fontSize="10" fontWeight="700" fill="#065F46">
                  t{i + 1}
                </text>
              </g>
            );
          })}
          <path d={`M ${startX} 120 Q ${startX + 32.5} 70 ${startX + 65} 120`} fill="none" stroke="#EA580C" strokeWidth="3" />
          <text x={startX + 32.5} y="78" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#C2410C">
            +d
          </text>
        </svg>
      );
    }

    case "algebra-probability-spinner": {
      const spinDeg = (phase * 110) % 360;
      return (
        <svg viewBox="0 0 360 190" className="w-full h-48">
          <rect width="360" height="190" rx="20" fill="#FEFCE8" />
          <g transform="translate(180, 98)">
            <circle cx="0" cy="0" r="62" fill="#FFFFFF" stroke="#374151" strokeWidth="2.5" />
            {[0, 60, 120, 180, 240, 300].map((ang, i) => (
              <g key={ang} transform={`rotate(${ang})`}>
                <line x1="0" y1="0" x2="0" y2="-62" stroke="#94A3B8" strokeWidth="1.5" />
                <text x="18" y="-32" fontSize="11" fontWeight="700" fill="#1E293B">{i + 1}</text>
              </g>
            ))}
            <g transform={`rotate(${spinDeg})`}>
              <line x1="0" y1="8" x2="0" y2="-48" stroke="#DC2626" strokeWidth="3.5" strokeLinecap="round" />
              <polygon points="0,-54 -5,-42 5,-42" fill="#DC2626" />
            </g>
            <circle cx="0" cy="0" r="6" fill="#111827" />
          </g>
          <text x="180" y="178" textAnchor="middle" fontSize="10" fontWeight="700" fill="#854D0E">
            P(E) = n(E) / n(S)
          </text>
        </svg>
      );
    }

    case "central-dogma":
      return (
        <svg viewBox="0 0 360 190" className="w-full h-48">
          <rect width="360" height="190" rx="20" fill="#EFF6FF" />
          <rect x="16" y="55" width="88" height="76" rx="14" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
          <text x="60" y="84" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E3A8A">DNA</text>
          <text x="60" y="101" textAnchor="middle" fontSize="9.5" fill="#1E40AF">Nucleus</text>
          <text x="60" y="116" textAnchor="middle" fontSize="9" fill="#3B82F6">T-A-C</text>
          <line x1="106" y1="93" x2="132" y2="93" stroke="#1E3A8A" strokeWidth="2" />
          <polygon points="136,93 128,89 128,97" fill="#1E3A8A" />
          <text x="120" y="82" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#1E3A8A">Transcription</text>
          <rect x="138" y="55" width="88" height="76" rx="14" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
          <text x="182" y="84" textAnchor="middle" fontSize="11" fontWeight="700" fill="#92400E">mRNA</text>
          <text x="182" y="101" textAnchor="middle" fontSize="9.5" fill="#B45309">Cytoplasm</text>
          <text x="182" y="116" textAnchor="middle" fontSize="9" fill="#D97706">A-U-G</text>
          <line x1="228" y1="93" x2="254" y2="93" stroke="#92400E" strokeWidth="2" />
          <polygon points="258,93 250,89 250,97" fill="#92400E" />
          <text x="242" y="82" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#92400E">Translation</text>
          <rect x="260" y="55" width="84" height="76" rx="14" fill="#D1FAE5" stroke="#059669" strokeWidth="2" />
          <text x="302" y="84" textAnchor="middle" fontSize="11" fontWeight="700" fill="#065F46">Protein</text>
          <text x="302" y="101" textAnchor="middle" fontSize="9.5" fill="#047857">Ribosome</text>
          <text x="302" y="116" textAnchor="middle" fontSize="9" fill="#059669">Amino Acids</text>
        </svg>
      );

    case "cellular-respiration-atp":
      return (
        <svg viewBox="0 0 360 190" className="w-full h-48">
          <rect width="360" height="190" rx="20" fill="#ECFDF5" />
          <rect x="16" y="60" width="76" height="68" rx="14" fill="#FFFFFF" stroke="#059669" strokeWidth="2" />
          <text x="54" y="88" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#065F46">Glycolysis</text>
          <text x="54" y="104" textAnchor="middle" fontSize="9" fill="#047857">Cytoplasm</text>
          <text x="54" y="118" textAnchor="middle" fontSize="9" fontWeight="700" fill="#059669">2 ATP</text>
          <line x1="94" y1="94" x2="112" y2="94" stroke="#065F46" strokeWidth="2" />
          <rect x="114" y="60" width="96" height="68" rx="14" fill="#D1FAE5" stroke="#059669" strokeWidth="2" />
          <text x="162" y="88" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#065F46">Krebs Cycle</text>
          <text x="162" y="104" textAnchor="middle" fontSize="9" fill="#047857">Mitochondria</text>
          <text x="162" y="118" textAnchor="middle" fontSize="9" fontWeight="700" fill="#059669">2 ATP + NADH₂</text>
          <line x1="212" y1="94" x2="230" y2="94" stroke="#065F46" strokeWidth="2" />
          <rect x="232" y="60" width="112" height="68" rx="14" fill="#065F46" />
          <text x="288" y="88" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">ETC Chain</text>
          <text x="288" y="104" textAnchor="middle" fontSize="9" fill="#A7F3D0">O₂ Acceptor</text>
          <text x="288" y="118" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#FDE68A">34 ATP (38 Total)</text>
        </svg>
      );

    case "green-energy-solar":
      return (
        <svg viewBox="0 0 360 190" className="w-full h-48">
          <rect width="360" height="190" rx="20" fill="#FFFBEB" />
          <circle cx="52" cy="52" r="22" fill="#F59E0B" />
          <text x="52" y="90" textAnchor="middle" fontSize="10" fontWeight="700" fill="#92400E">Sunlight</text>
          <line x1="78" y1="68" x2="112" y2="88" stroke="#D97706" strokeWidth="2.5" strokeDasharray="4 3" />
          <rect x="114" y="58" width="84" height="64" rx="12" fill="#1E3A8A" stroke="#60A5FA" strokeWidth="2" />
          <text x="156" y="86" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">Solar PV</text>
          <text x="156" y="104" textAnchor="middle" fontSize="9.5" fill="#BFDBFE">DC Power</text>
          <line x1="200" y1="90" x2="226" y2="90" stroke="#1E3A8A" strokeWidth="2" />
          <rect x="228" y="64" width="56" height="52" rx="10" fill="#FFFFFF" stroke="#059669" strokeWidth="2" />
          <text x="256" y="88" textAnchor="middle" fontSize="10" fontWeight="700" fill="#065F46">Inverter</text>
          <text x="256" y="103" textAnchor="middle" fontSize="9" fill="#047857">DC → AC</text>
          <line x1="286" y1="90" x2="306" y2="90" stroke="#059669" strokeWidth="2" />
          <rect x="308" y="68" width="38" height="44" rx="8" fill="#D1FAE5" stroke="#059669" strokeWidth="2" />
          <text x="327" y="94" textAnchor="middle" fontSize="10" fontWeight="700" fill="#065F46">Grid</text>
        </svg>
      );

    case "food-chain-trophic":
      return (
        <svg viewBox="0 0 360 190" className="w-full h-48">
          <rect width="360" height="190" rx="20" fill="#F0FDF4" />
          <polygon points="180,22 214,58 146,58" fill="#FCA5A5" stroke="#DC2626" strokeWidth="1.5" />
          <text x="180" y="50" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#7F1D1D">Apex 10 kcal</text>
          <polygon points="146,60 214,60 242,96 118,96" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" />
          <text x="180" y="82" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#92400E">Secondary Consumers (100 kcal)</text>
          <polygon points="118,98 242,98 272,134 88,134" fill="#BFDBFE" stroke="#2563EB" strokeWidth="1.5" />
          <text x="180" y="120" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1E3A8A">Primary Consumers (1,000 kcal)</text>
          <polygon points="88,136 272,136 304,172 56,172" fill="#A7F3D0" stroke="#059669" strokeWidth="1.5" />
          <text x="180" y="158" textAnchor="middle" fontSize="10" fontWeight="700" fill="#065F46">Producers / Plants (10,000 kcal)</text>
        </svg>
      );

    case "disaster-management-cycle":
      return (
        <svg viewBox="0 0 360 190" className="w-full h-48">
          <rect width="360" height="190" rx="20" fill="#FEF2F2" />
          <rect x="44" y="28" width="116" height="48" rx="12" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
          <text x="102" y="56" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1E3A8A">1. Preparedness</text>
          <rect x="200" y="28" width="116" height="48" rx="12" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2" />
          <text x="258" y="56" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#991B1B">2. Response (112)</text>
          <rect x="200" y="114" width="116" height="48" rx="12" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
          <text x="258" y="142" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#92400E">3. Recovery</text>
          <rect x="44" y="114" width="116" height="48" rx="12" fill="#D1FAE5" stroke="#059669" strokeWidth="2" />
          <text x="102" y="142" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#065F46">4. Mitigation</text>
          <line x1="162" y1="52" x2="196" y2="52" stroke="#374151" strokeWidth="2" />
          <line x1="258" y1="78" x2="258" y2="110" stroke="#374151" strokeWidth="2" />
          <line x1="196" y1="138" x2="162" y2="138" stroke="#374151" strokeWidth="2" />
          <line x1="102" y1="110" x2="102" y2="78" stroke="#374151" strokeWidth="2" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 360 190" className="w-full h-48">
          <rect width="360" height="190" rx="20" fill="#FDF2F8" />
          <circle cx="95" cy="95" r="28" fill="#FBCFE8" stroke="#DB2777" strokeWidth="2" />
          <text x="95" y="99" textAnchor="middle" fontSize="11" fontWeight="700" fill="#831843">
            Reactants
          </text>
          <line x1="135" y1="95" x2="215" y2="95" stroke="#111827" strokeWidth="2.5" />
          <polygon points="222,95 212,90 212,100" fill="#111827" />
          <circle cx="265" cy="95" r="28" fill="#A7F3D0" stroke="#059669" strokeWidth="2" />
          <text x="265" y="99" textAnchor="middle" fontSize="11" fontWeight="700" fill="#064E3B">
            Products
          </text>
        </svg>
      );
  }
}

function InteractiveSimulation({ type, isPlaying }: { type: SimulationType; isPlaying: boolean }) {
  const phase = useRafPhase(isPlaying, 1.2);
  // Ch 1 Gravity Calculator
  const [m1, setM1] = useState(75);
  const [m2, setM2] = useState(80);
  const [dist, setDist] = useState(2);

  // Algebra Linear / Quadratic / AP / Probability states
  const [linSlope, setLinSlope] = useState(1);
  const [linIntercept, setLinIntercept] = useState(0);
  const [quadA, setQuadA] = useState(1);
  const [quadB, setQuadB] = useState(-2);
  const [quadC, setQuadC] = useState(-3);
  const [apFirst, setApFirst] = useState(2);
  const [apDiff, setApDiff] = useState(3);
  const [probTarget, setProbTarget] = useState(4);
  const [probRolls, setProbRolls] = useState<number[]>([4, 2, 6, 4]);
  const [manualSpinAngle, setManualSpinAngle] = useState(0);

  // Ch 1 Earth vs Moon
  const [earthJump, setEarthJump] = useState(1.2);

  // Ch 2 Period 2 Slider
  const [periodIdx, setPeriodIdx] = useState(0);
  const period2 = [
    { sym: "Li", name: "Lithium", r: 152, shells: 2, type: "Metal" },
    { sym: "Be", name: "Beryllium", r: 111, shells: 2, type: "Metal" },
    { sym: "B", name: "Boron", r: 88, shells: 2, type: "Metalloid" },
    { sym: "C", name: "Carbon", r: 77, shells: 2, type: "Nonmetal" },
    { sym: "N", name: "Nitrogen", r: 74, shells: 2, type: "Nonmetal" },
    { sym: "O", name: "Oxygen", r: 66, shells: 2, type: "Nonmetal" },
  ];

  // Ch 3 Equation Balancer
  const [cNaoh, setCNaoh] = useState(1);
  const [cH2o, setCH2o] = useState(1);

  // Ch 4 Polarity toggle
  const [reversed, setReversed] = useState(false);

  // Ch 5 Heat Slider
  const [temp, setTemp] = useState(4);

  // Ch 6 TIR Slider
  const [angleI, setAngleI] = useState(30);

  // Ch 7 Lens Object Position
  const [objPosIdx, setObjPosIdx] = useState(0);
  const lensPositions = [
    { label: "Beyond 2F₁", img: "Between F₂ & 2F₂", size: "Smaller", nature: "Real & Inverted" },
    { label: "At 2F₁", img: "At 2F₂", size: "Same Size", nature: "Real & Inverted" },
    { label: "Between F₁ & 2F₁", img: "Beyond 2F₂", size: "Larger", nature: "Real & Inverted" },
    { label: "Between F₁ & O", img: "Same side as object", size: "Very Large", nature: "Virtual & Erect" },
  ];

  // Ch 8 Ore Selector
  const [oreIdx, setOreIdx] = useState(0);
  const ores = [
    { ore: "Zinc Blende (ZnS)", method: "Froth Floatation", reason: "Hydrophobic sulphide sticks to pine oil foam." },
    { ore: "Cassiterite (SnO₂ + FeWO₄)", method: "Magnetic Separation", reason: "Magnetic FeWO₄ sticks to electromagnetic roller." },
    { ore: "Bauxite (Al₂O₃·2H₂O)", method: "Leaching (Bayer's)", reason: "Alumina dissolves in NaOH while gangue stays solid." },
  ];

  if (type === "algebra-linear-sim") {
    // Line 1: y = linSlope * x + linIntercept ; Line 2: y = -x + 4
    const denom = linSlope + 1;
    const hasUnique = Math.abs(denom) > 0.01;
    const ix = hasUnique ? (4 - linIntercept) / denom : 0;
    const iy = hasUnique ? -ix + 4 : 0;
    const toSvgX = (x: number) => 180 + x * 24;
    const toSvgY = (y: number) => 95 - y * 14;
    const pulseR = 6 + Math.sin(phase * 3.5) * 2.5;
    return (
      <div className="space-y-3">
        <svg viewBox="0 0 360 190" className="w-full h-44 rounded-2xl bg-[#F8FAFC] border border-[var(--border-subtle)]">
          <line x1="30" y1="95" x2="330" y2="95" stroke="#CBD5E1" strokeWidth="1.5" />
          <line x1="180" y1="15" x2="180" y2="175" stroke="#CBD5E1" strokeWidth="1.5" />
          <line
            x1={toSvgX(-5)}
            y1={toSvgY(linSlope * -5 + linIntercept)}
            x2={toSvgX(5)}
            y2={toSvgY(linSlope * 5 + linIntercept)}
            stroke="#2563EB"
            strokeWidth="3"
          />
          <line x1={toSvgX(-5)} y1={toSvgY(9)} x2={toSvgX(5)} y2={toSvgY(-1)} stroke="#059669" strokeWidth="3" />
          {hasUnique && (
            <>
              <circle cx={toSvgX(ix)} cy={toSvgY(iy)} r={pulseR + 4} fill="#F59E0B" opacity="0.3" />
              <circle cx={toSvgX(ix)} cy={toSvgY(iy)} r="5.5" fill="#D97706" stroke="#FFFFFF" strokeWidth="2" />
            </>
          )}
        </svg>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3 text-xs font-semibold text-[var(--text-secondary)]">
            Slope m₁: <strong className="text-[var(--text-primary)]">{linSlope}</strong>
            <input type="range" min={-2} max={3} step={0.5} value={linSlope} onChange={(e) => setLinSlope(Number(e.target.value))} className="mt-2 w-full accent-[var(--accent-primary)]" />
          </label>
          <label className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3 text-xs font-semibold text-[var(--text-secondary)]">
            Intercept c₁: <strong className="text-[var(--text-primary)]">{linIntercept}</strong>
            <input type="range" min={-3} max={4} step={1} value={linIntercept} onChange={(e) => setLinIntercept(Number(e.target.value))} className="mt-2 w-full accent-[var(--accent-primary)]" />
          </label>
        </div>
        <div className="rounded-2xl bg-[var(--accent-soft)] px-4 py-3 text-xs sm:text-sm font-bold text-[var(--accent-soft-text)]">
          Line 1: y = {linSlope}x + ({linIntercept}) &amp; Line 2: y = -x + 4 →{" "}
          {hasUnique ? `Intersection: (${ix.toFixed(2)}, ${iy.toFixed(2)})` : "Parallel lines (No unique solution)"}
        </div>
      </div>
    );
  }

  if (type === "algebra-quadratic-sim") {
    const safeA = quadA === 0 ? 1 : quadA;
    const disc = quadB * quadB - 4 * safeA * quadC;
    const pts: string[] = [];
    for (let x = -5; x <= 5; x += 0.25) {
      const y = safeA * x * x + quadB * x + quadC;
      const sx = 180 + x * 24;
      const sy = Math.max(12, Math.min(178, 115 - y * 9));
      pts.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
    }
    const tracerXVal = -4 + ((phase * 1.4) % 8);
    const tracerYVal = safeA * tracerXVal * tracerXVal + quadB * tracerXVal + quadC;
    const tracerSx = 180 + tracerXVal * 24;
    const tracerSy = Math.max(12, Math.min(178, 115 - tracerYVal * 9));
    return (
      <div className="space-y-3">
        <svg viewBox="0 0 360 190" className="w-full h-44 rounded-2xl bg-[#EFF6FF] border border-[var(--border-subtle)]">
          <line x1="30" y1="115" x2="330" y2="115" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="180" y1="12" x2="180" y2="178" stroke="#94A3B8" strokeWidth="1.5" />
          <polyline points={pts.join(" ")} fill="none" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />
          <circle cx={tracerSx} cy={tracerSy} r="6" fill="#EA580C" stroke="#FFFFFF" strokeWidth="2" />
        </svg>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3 text-xs font-semibold text-[var(--text-secondary)]">
            a: <strong className="text-[var(--text-primary)]">{safeA}</strong>
            <input type="range" min={-2} max={2} step={1} value={safeA} onChange={(e) => setQuadA(Number(e.target.value) || 1)} className="mt-2 w-full accent-[var(--accent-primary)]" />
          </label>
          <label className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3 text-xs font-semibold text-[var(--text-secondary)]">
            b: <strong className="text-[var(--text-primary)]">{quadB}</strong>
            <input type="range" min={-6} max={6} step={1} value={quadB} onChange={(e) => setQuadB(Number(e.target.value))} className="mt-2 w-full accent-[var(--accent-primary)]" />
          </label>
          <label className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3 text-xs font-semibold text-[var(--text-secondary)]">
            c: <strong className="text-[var(--text-primary)]">{quadC}</strong>
            <input type="range" min={-4} max={4} step={1} value={quadC} onChange={(e) => setQuadC(Number(e.target.value))} className="mt-2 w-full accent-[var(--accent-primary)]" />
          </label>
        </div>
        <div className="rounded-2xl bg-[var(--accent-soft)] px-4 py-3 text-xs sm:text-sm font-bold text-[var(--accent-soft-text)]">
          y = {safeA}x² + ({quadB})x + ({quadC}) → Δ = {disc} ({disc > 0 ? "2 Real Roots" : disc === 0 ? "1 Equal Root" : "No Real Roots"})
        </div>
      </div>
    );
  }

  if (type === "algebra-ap-sim") {
    const terms = [0, 1, 2, 3, 4].map((i) => apFirst + i * apDiff);
    const activeHop = Math.floor(phase * 1.1) % 4;
    const startX = 48 + activeHop * 66;
    return (
      <div className="space-y-3">
        <svg viewBox="0 0 360 150" className="w-full h-36 rounded-2xl bg-[#F0FDF4] border border-[var(--border-subtle)]">
          <line x1="25" y1="100" x2="335" y2="100" stroke="#374151" strokeWidth="2.5" />
          {terms.map((val, i) => {
            const cx = 48 + i * 66;
            return (
              <g key={i}>
                <circle cx={cx} cy="100" r={i === activeHop + 1 ? 7 : 5} fill={i <= activeHop + 1 ? "#059669" : "#94A3B8"} />
                <text x={cx} y="125" textAnchor="middle" fontSize="11" fontWeight="700" fill="#065F46">
                  {val}
                </text>
              </g>
            );
          })}
          <path d={`M ${startX} 95 Q ${startX + 33} 42 ${startX + 66} 95`} fill="none" stroke="#EA580C" strokeWidth="3" />
          <text x={startX + 33} y="56" textAnchor="middle" fontSize="11" fontWeight="700" fill="#C2410C">
            +{apDiff}
          </text>
        </svg>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3 text-xs font-semibold text-[var(--text-secondary)]">
            First Term (a): <strong className="text-[var(--text-primary)]">{apFirst}</strong>
            <input type="range" min={-5} max={10} value={apFirst} onChange={(e) => setApFirst(Number(e.target.value))} className="mt-2 w-full accent-[var(--accent-primary)]" />
          </label>
          <label className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3 text-xs font-semibold text-[var(--text-secondary)]">
            Common Difference (d): <strong className="text-[var(--text-primary)]">{apDiff}</strong>
            <input type="range" min={1} max={8} value={apDiff} onChange={(e) => setApDiff(Number(e.target.value))} className="mt-2 w-full accent-[var(--accent-primary)]" />
          </label>
        </div>
        <div className="rounded-2xl bg-[var(--accent-soft)] px-4 py-3 text-xs sm:text-sm font-bold text-[var(--accent-soft-text)]">
          AP Sequence: {terms.join(", ")} • t₁₀ = {apFirst + 9 * apDiff}
        </div>
      </div>
    );
  }

  if (type === "algebra-probability-sim") {
    const autoAngle = isPlaying ? (phase * 140) % 360 : 0;
    const displayAngle = (manualSpinAngle + autoAngle) % 360;
    const hits = probRolls.filter((r) => r === probTarget).length;
    const spinOnce = () => {
      const outcome = Math.floor(Math.random() * 6) + 1;
      setManualSpinAngle((prev) => prev + 360 + outcome * 60);
      setProbRolls((prev) => [...prev.slice(-19), outcome]);
    };
    return (
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row items-center gap-4 rounded-2xl bg-[#FEFCE8] border border-[var(--border-subtle)] p-4">
          <svg viewBox="0 0 140 140" className="w-28 h-28 shrink-0">
            <circle cx="70" cy="70" r="58" fill="#FFFFFF" stroke="#374151" strokeWidth="2.5" />
            {[0, 60, 120, 180, 240, 300].map((ang, i) => (
              <g key={ang} transform={`translate(70,70) rotate(${ang})`}>
                <line x1="0" y1="0" x2="0" y2="-58" stroke="#CBD5E1" strokeWidth="1.5" />
                <text x="16" y="-32" fontSize="11" fontWeight="700" fill={i + 1 === probTarget ? "#DC2626" : "#1E293B"}>
                  {i + 1}
                </text>
              </g>
            ))}
            <g transform={`translate(70,70) rotate(${displayAngle})`}>
              <line x1="0" y1="8" x2="0" y2="-45" stroke="#DC2626" strokeWidth="3.5" strokeLinecap="round" />
              <polygon points="0,-52 -5,-40 5,-40" fill="#DC2626" />
            </g>
            <circle cx="70" cy="70" r="5" fill="#111827" />
          </svg>
          <div className="flex-1 space-y-2 w-full">
            <label className="block text-xs font-semibold text-[#374151]">
              Target Number: <strong className="text-[#111827]">{probTarget}</strong> (Theoretical P = 1/6 ≈ 16.7%)
              <input type="range" min={1} max={6} value={probTarget} onChange={(e) => setProbTarget(Number(e.target.value))} className="mt-1.5 w-full accent-[#D97706]" />
            </label>
            <button
              type="button"
              onClick={spinOnce}
              className="rounded-full bg-[#111827] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#374151] transition-colors"
            >
              Spin &amp; Record Trial
            </button>
          </div>
        </div>
        <div className="rounded-2xl bg-[var(--accent-soft)] px-4 py-3 text-xs sm:text-sm font-bold text-[var(--accent-soft-text)]">
          Experimental P({probTarget}) = {hits}/{probRolls.length} ({Math.round((hits / probRolls.length) * 100)}%) • Last 6: {probRolls.slice(-6).join(", ")}
        </div>
      </div>
    );
  }

  if (type === "math-formula-explorer") {
    const disc = m1 * m1 - 4 * 1 * m2;
    const pts: string[] = [];
    for (let x = -6; x <= 6; x += 0.3) {
      const y = x * x + (m1 - 10) * x + (m2 - 20);
      const sx = 180 + x * 22;
      const sy = Math.max(12, Math.min(138, 95 - y * 3));
      pts.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
    }
    const tx = -4 + ((phase * 1.3) % 8);
    const ty = tx * tx + (m1 - 10) * tx + (m2 - 20);
    return (
      <div className="space-y-3">
        <svg viewBox="0 0 360 150" className="w-full h-36 rounded-2xl bg-[#F3F5F8] border border-[var(--border-subtle)]">
          <line x1="30" y1="95" x2="330" y2="95" stroke="#CBD5E1" strokeWidth="1.5" />
          <line x1="180" y1="10" x2="180" y2="140" stroke="#CBD5E1" strokeWidth="1.5" />
          <polyline points={pts.join(" ")} fill="none" stroke="#355C7D" strokeWidth="3" />
          <circle cx={180 + tx * 22} cy={Math.max(12, Math.min(138, 95 - ty * 3))} r="5.5" fill="#EA580C" stroke="#FFFFFF" strokeWidth="2" />
        </svg>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3 text-xs font-semibold text-[var(--text-secondary)]">
            Coefficient b: <strong className="text-[var(--text-primary)]">{m1}</strong>
            <input type="range" min={1} max={20} value={m1} onChange={(e) => setM1(Number(e.target.value))} className="mt-2 w-full accent-[var(--accent-primary)]" />
          </label>
          <label className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3 text-xs font-semibold text-[var(--text-secondary)]">
            Constant c: <strong className="text-[var(--text-primary)]">{m2}</strong>
            <input type="range" min={1} max={50} value={m2} onChange={(e) => setM2(Number(e.target.value))} className="mt-2 w-full accent-[var(--accent-primary)]" />
          </label>
        </div>
        <div className="rounded-2xl bg-[var(--accent-soft)] px-4 py-3 text-sm font-bold text-[var(--accent-soft-text)]">
          For x² + {m1}x + {m2} = 0 → Discriminant Δ = b² − 4ac = {disc} ({disc > 0 ? "Real & unequal" : disc === 0 ? "Real & equal" : "Not real"})
        </div>
      </div>
    );
  }

  if (type === "gravity-calculator") {
    const forceNum = (6.67e-11 * m1 * m2) / (dist * dist);
    const force = forceNum.toExponential(3);
    const r1 = 12 + Math.round(m1 / 14);
    const r2 = 12 + Math.round(m2 / 14);
    const gap = 40 + dist * 16;
    const x1 = 180 - gap / 2;
    const x2 = 180 + gap / 2;
    const pulseShift = (phase * (18 / Math.max(1, dist))) % (gap / 2);
    return (
      <div className="space-y-4">
        <svg viewBox="0 0 360 130" className="w-full h-32 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE]">
          <line x1={x1} y1="65" x2={x2} y2="65" stroke="#93C5FD" strokeWidth="2" strokeDasharray="4 4" />
          <circle cx={x1 + pulseShift} cy="65" r="4" fill="#DC2626" />
          <circle cx={x2 - pulseShift} cy="65" r="4" fill="#DC2626" />
          <circle cx={x1} cy="65" r={r1} fill="#2563EB" />
          <text x={x1} y="69" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">m₁</text>
          <circle cx={x2} cy="65" r={r2} fill="#059669" />
          <text x={x2} y="69" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">m₂</text>
          <text x="180" y="115" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E3A8A">
            d = {dist} m • Live Force F = {force} N
          </text>
        </svg>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="rounded-2xl bg-[#F8F5F0] p-3 text-xs font-semibold text-[#374151]">
            Mass 1: <strong className="text-[#111827]">{m1} kg</strong>
            <input type="range" min={10} max={200} value={m1} onChange={(e) => setM1(Number(e.target.value))} className="mt-2 w-full accent-[#FF8C69]" />
          </label>
          <label className="rounded-2xl bg-[#F8F5F0] p-3 text-xs font-semibold text-[#374151]">
            Mass 2: <strong className="text-[#111827]">{m2} kg</strong>
            <input type="range" min={10} max={200} value={m2} onChange={(e) => setM2(Number(e.target.value))} className="mt-2 w-full accent-[#FF8C69]" />
          </label>
          <label className="rounded-2xl bg-[#F8F5F0] p-3 text-xs font-semibold text-[#374151]">
            Distance (d): <strong className="text-[#111827]">{dist} m</strong>
            <input type="range" min={1} max={10} value={dist} onChange={(e) => setDist(Number(e.target.value))} className="mt-2 w-full accent-[#FF8C69]" />
          </label>
        </div>
        <div className="rounded-2xl bg-[#DCEEFB] px-4 py-3 text-sm font-bold text-[#1E3A8A]">
          Live Force F = {force} N
        </div>
      </div>
    );
  }

  if (type === "earth-moon-jump") {
    return (
      <div className="space-y-3">
        <label className="block rounded-2xl bg-[#F8F5F0] p-3.5 text-xs font-semibold text-[#374151]">
          Your Jump Height on Earth: <strong className="text-[#111827]">{earthJump.toFixed(1)} m</strong>
          <input type="range" min={0.5} max={2.5} step={0.1} value={earthJump} onChange={(e) => setEarthJump(Number(e.target.value))} className="mt-2 w-full accent-[#FF8C69]" />
        </label>
        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="rounded-2xl bg-[#DCEEFB] p-3">
            <p className="text-xs font-bold text-[#1E5F8F]">Earth (g = 9.8 m/s²)</p>
            <p className="text-lg font-extrabold text-[#111827]">{earthJump.toFixed(1)} m</p>
          </div>
          <div className="rounded-2xl bg-[#EAE4FA] p-3">
            <p className="text-xs font-bold text-[#533BA6]">Moon (1/6th g)</p>
            <p className="text-lg font-extrabold text-[#111827]">{(earthJump * 6).toFixed(1)} m</p>
          </div>
        </div>
      </div>
    );
  }

  if (type === "periodic-trend-slider") {
    const el = period2[periodIdx];
    return (
      <div className="space-y-3">
        <label className="block rounded-2xl bg-[#F8F5F0] p-3.5 text-xs font-semibold text-[#374151]">
          Slide Left → Right Across Period 2: <strong className="text-[#111827]">{el.name} ({el.sym})</strong>
          <input type="range" min={0} max={period2.length - 1} value={periodIdx} onChange={(e) => setPeriodIdx(Number(e.target.value))} className="mt-2 w-full accent-[#74C9BC]" />
        </label>
        <div className="flex items-center justify-between rounded-2xl bg-[#E6F8F5] p-4">
          <div>
            <p className="text-sm font-bold text-[#111827]">Radius: {el.r} pm ({el.type})</p>
            <p className="text-xs font-medium text-[#374151]">Shells: {el.shells} (fixed!)</p>
          </div>
          <div style={{ width: `${Math.round(el.r / 2.5)}px`, height: `${Math.round(el.r / 2.5)}px` }} className="rounded-full bg-[#74C9BC] flex items-center justify-center text-xs font-bold text-[#111827] transition-all duration-200">
            {el.sym}
          </div>
        </div>
      </div>
    );
  }

  if (type === "equation-balancer-sim") {
    const isBalanced = cNaoh === 2 && cH2o === 2;
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-[#F8F5F0] p-4 text-sm sm:text-base font-bold text-[#111827]">
          <select value={cNaoh} onChange={(e) => setCNaoh(Number(e.target.value))} aria-label="NaOH coefficient" className="rounded-lg border border-[#D1D5DB] bg-white px-2 py-1">
            {[1, 2, 3].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
          <span>NaOH + H₂SO₄ → Na₂SO₄ +</span>
          <select value={cH2o} onChange={(e) => setCH2o(Number(e.target.value))} aria-label="H2O coefficient" className="rounded-lg border border-[#D1D5DB] bg-white px-2 py-1">
            {[1, 2, 3].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
          <span>H₂O</span>
        </div>
        <div className={`rounded-2xl px-4 py-3 text-xs sm:text-sm font-bold ${isBalanced ? "bg-[#E8F8EE] text-[#237A4B]" : "bg-[#FEF3C7] text-[#92400E]"}`}>
          {isBalanced
            ? "Balanced! Left: Na(2), O(6), H(4), S(1) = Right: Na(2), O(6), H(4), S(1)."
            : `Not balanced yet — Left Na=${cNaoh} vs Right Na=2; Left H=${cNaoh + 2} vs Right H=${cH2o * 2}.`}
        </div>
      </div>
    );
  }

  if (type === "motor-polarity-sim") {
    return (
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => setReversed((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-full bg-[#111827] px-4 py-2 text-xs font-bold text-white hover:bg-[#374151] transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Swap Battery Polarity ({reversed ? "Reversed" : "Normal"})</span>
        </button>
        <div className="rounded-2xl bg-[#F5ECD7] p-4 text-sm font-semibold text-[#111827]">
          Current direction: <strong>{reversed ? "B → A (Reversed)" : "A → B (Normal)"}</strong> • Motor / Needle deflects{" "}
          <strong>{reversed ? "Clockwise (East)" : "Anticlockwise (West)"}</strong>
        </div>
      </div>
    );
  }

  if (type === "heat-phase-slider") {
    const phaseLabel = temp === 0 ? "Melting (Ice + Water)" : temp < 4 ? "Contracting Water (Anomalous!)" : temp === 4 ? "Maximum Density (4°C Peak)" : temp < 100 ? "Expanding Liquid Water" : "Boiling (Water + Steam)";
    const speedMult = temp === 0 ? 1.5 : temp < 100 ? 2.5 + temp * 0.04 : 8.5;
    const amp = temp === 0 ? 2 : temp < 100 ? 5 + temp * 0.08 : 16;
    const particleColor = temp === 0 ? "#2563EB" : temp < 100 ? "#EA580C" : "#DC2626";
    return (
      <div className="space-y-3">
        <svg viewBox="0 0 360 120" className="w-full h-28 rounded-2xl bg-[#FFF7ED] border border-[#FDBA74]">
          {Array.from({ length: 12 }).map((_, idx) => {
            const col = idx % 4;
            const row = Math.floor(idx / 4);
            const bx = 75 + col * 70 + Math.sin(phase * speedMult + idx * 1.7) * amp;
            const by = 28 + row * 32 + Math.cos(phase * speedMult * 1.1 + idx * 2.1) * amp;
            return <circle key={idx} cx={bx} cy={by} r="6.5" fill={particleColor} opacity="0.88" />;
          })}
          <text x="180" y="112" textAnchor="middle" fontSize="10" fontWeight="700" fill="#9A3412">
            Molecular Kinetic Energy @ {temp}°C ({temp === 0 ? "Solid Lattice" : temp < 100 ? "Liquid Flow" : "Gas Vapor"})
          </text>
        </svg>
        <label className="block rounded-2xl bg-[#F8F5F0] p-3.5 text-xs font-semibold text-[#374151]">
          Water Temperature: <strong className="text-[#111827]">{temp}°C</strong>
          <input type="range" min={0} max={100} value={temp} onChange={(e) => setTemp(Number(e.target.value))} className="mt-2 w-full accent-[#F09D75]" />
        </label>
        <div className="rounded-2xl bg-[#FBE4D8] px-4 py-3 text-sm font-bold text-[#9A3412]">
          State: {phaseLabel}
        </div>
      </div>
    );
  }

  if (type === "tir-angle-slider") {
    const isTir = angleI > 42;
    return (
      <div className="space-y-3">
        <label className="block rounded-2xl bg-[#F8F5F0] p-3.5 text-xs font-semibold text-[#374151]">
          Incident Angle (i) in Glass: <strong className="text-[#111827]">{angleI}°</strong> (Critical Angle = 42°)
          <input type="range" min={15} max={65} value={angleI} onChange={(e) => setAngleI(Number(e.target.value))} className="mt-2 w-full accent-[#74B4E6]" />
        </label>
        <div className={`rounded-2xl px-4 py-3 text-sm font-bold ${isTir ? "bg-[#FEF3C7] text-[#92400E]" : "bg-[#DCEEFB] text-[#1E3A8A]"}`}>
          {isTir ? "Total Internal Reflection! All light reflects back inside glass." : angleI === 42 ? "At Critical Angle (r = 90°): Ray skims along boundary." : "Refraction: Ray exits into air bending away from normal."}
        </div>
      </div>
    );
  }

  if (type === "lens-object-slider") {
    const current = lensPositions[objPosIdx];
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {lensPositions.map((pos, idx) => (
            <button
              key={pos.label}
              type="button"
              onClick={() => setObjPosIdx(idx)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                objPosIdx === idx ? "bg-[#111827] text-white" : "bg-[#F3ECE6] text-[#374151]"
              }`}
            >
              {pos.label}
            </button>
          ))}
        </div>
        <div className="rounded-2xl bg-[#EAE4FA] p-4 text-sm font-semibold text-[#111827] space-y-1">
          <p>Image Position: <strong>{current.img}</strong></p>
          <p>Size &amp; Nature: <strong>{current.size} • {current.nature}</strong></p>
        </div>
      </div>
    );
  }

  const ore = ores[oreIdx];
  if (type === "science2-codon-sim") {
    const codons = [
      { codon: "AUG", dna: "TAC", trna: "UAC", amino: "Methionine (Start Codon)" },
      { codon: "GCA", dna: "CGT", trna: "CGU", amino: "Alanine" },
      { codon: "UUU", dna: "AAA", trna: "AAA", amino: "Phenylalanine" },
      { codon: "UAA", dna: "ATT", trna: "—", amino: "Stop Signal (Translation Ends)" },
    ];
    const selected = codons[oreIdx % codons.length];
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {codons.map((c, idx) => (
            <button
              key={c.codon}
              type="button"
              onClick={() => setOreIdx(idx)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                oreIdx % codons.length === idx ? "bg-[#111827] text-white" : "bg-[#F3ECE6] text-[#374151]"
              }`}
            >
              mRNA: {c.codon}
            </button>
          ))}
        </div>
        <div className="rounded-2xl bg-[#DBEAFE] p-4 text-sm font-semibold text-[#1E3A8A] space-y-1">
          <p>DNA Template: <strong>{selected.dna}</strong> → mRNA Codon: <strong>{selected.codon}</strong> → tRNA Anticodon: <strong>{selected.trna}</strong></p>
          <p className="text-xs text-[#1E40AF]">Translated Output: <strong>{selected.amino}</strong></p>
        </div>
      </div>
    );
  }

  if (type === "science2-atp-sim") {
    const glucoseCount = Math.max(1, Math.min(5, Math.round(m1 / 40)));
    const aerobic = dist <= 5;
    const totalAtp = glucoseCount * (aerobic ? 38 : 2);
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="rounded-2xl bg-[#F8F5F0] p-3 text-xs font-semibold text-[#374151]">
            Glucose Molecules: <strong className="text-[#111827]">{glucoseCount}</strong>
            <input type="range" min={40} max={200} step={40} value={m1} onChange={(e) => setM1(Number(e.target.value))} className="mt-2 w-full accent-[#059669]" />
          </label>
          <label className="rounded-2xl bg-[#F8F5F0] p-3 text-xs font-semibold text-[#374151]">
            Oxygen Supply: <strong className="text-[#111827]">{aerobic ? "Present (Aerobic)" : "Absent (Fermentation)"}</strong>
            <input type="range" min={1} max={10} value={dist} onChange={(e) => setDist(Number(e.target.value))} className="mt-2 w-full accent-[#059669]" />
          </label>
        </div>
        <div className="rounded-2xl bg-[#D1FAE5] px-4 py-3 text-sm font-bold text-[#065F46]">
          Net Yield: {totalAtp} ATP ({aerobic ? "Glycolysis + Krebs + ETC → CO₂ + H₂O" : "Glycolysis only → Lactic Acid / Alcohol"})
        </div>
      </div>
    );
  }

  if (type === "science2-solar-sim") {
    const cellsSeries = Math.max(1, Math.round(m1 / 25));
    const parallelStrings = Math.max(1, Math.round(m2 / 40));
    const voltage = (cellsSeries * 0.5).toFixed(1);
    const current = (parallelStrings * 3.0).toFixed(1);
    const power = (Number(voltage) * Number(current)).toFixed(1);
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="rounded-2xl bg-[#F8F5F0] p-3 text-xs font-semibold text-[#374151]">
            Cells in Series (adds Voltage): <strong className="text-[#111827]">{cellsSeries}</strong>
            <input type="range" min={25} max={200} step={25} value={m1} onChange={(e) => setM1(Number(e.target.value))} className="mt-2 w-full accent-[#D97706]" />
          </label>
          <label className="rounded-2xl bg-[#F8F5F0] p-3 text-xs font-semibold text-[#374151]">
            Strings in Parallel (adds Current): <strong className="text-[#111827]">{parallelStrings}</strong>
            <input type="range" min={40} max={200} step={40} value={m2} onChange={(e) => setM2(Number(e.target.value))} className="mt-2 w-full accent-[#D97706]" />
          </label>
        </div>
        <div className="rounded-2xl bg-[#FEF3C7] px-4 py-3 text-sm font-bold text-[#92400E]">
          DC Output: {voltage} V × {current} A = {power} W (→ Inverter converts DC to AC)
        </div>
      </div>
    );
  }

  if (type === "science2-trophic-sim") {
    const producerEnergy = Math.max(1000, m1 * 100);
    return (
      <div className="space-y-3">
        <label className="block rounded-2xl bg-[#F8F5F0] p-3 text-xs font-semibold text-[#374151]">
          Producer Solar Energy Captured: <strong className="text-[#111827]">{producerEnergy.toLocaleString()} kcal</strong>
          <input type="range" min={10} max={200} step={10} value={m1} onChange={(e) => setM1(Number(e.target.value))} className="mt-2 w-full accent-[#059669]" />
        </label>
        <div className="rounded-2xl bg-[#D1FAE5] px-4 py-3 text-xs sm:text-sm font-bold text-[#065F46]">
          10% Law Flow → Producers: {producerEnergy.toLocaleString()} → Herbivores: {(producerEnergy * 0.1).toLocaleString()} → Carnivores: {(producerEnergy * 0.01).toLocaleString()} → Apex: {(producerEnergy * 0.001).toLocaleString()} kcal
        </div>
      </div>
    );
  }

  if (type === "science2-disaster-sim") {
    const drills = [
      { name: "Earthquake", action: "Drop, Cover & Hold under a sturdy desk. Stay away from glass/balconies; never use lifts." },
      { name: "Flood", action: "Move to higher ground immediately. Switch off main electricity/gas and avoid wading in fast currents." },
      { name: "Fire", action: "Crawl low under smoke, cover nose with wet cloth, use stairs (never elevator), call 101 / 112." },
      { name: "Snakebite", action: "Keep victim calm & limb immobilized below heart level. Do NOT cut/suck wound; rush to hospital." },
    ];
    const drill = drills[oreIdx % drills.length];
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {drills.map((d, idx) => (
            <button
              key={d.name}
              type="button"
              onClick={() => setOreIdx(idx)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                oreIdx % drills.length === idx ? "bg-[#111827] text-white" : "bg-[#F3ECE6] text-[#374151]"
              }`}
            >
              {d.name}
            </button>
          ))}
        </div>
        <div className="rounded-2xl bg-[#FEE2E2] p-4 text-sm font-semibold text-[#991B1B]">
          <p>Immediate Action ({drill.name}): {drill.action}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {ores.map((item, idx) => (
          <button
            key={item.ore}
            type="button"
            onClick={() => setOreIdx(idx)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
              oreIdx === idx ? "bg-[#111827] text-white" : "bg-[#F3ECE6] text-[#374151]"
            }`}
          >
            {item.ore}
          </button>
        ))}
      </div>
      <div className="rounded-2xl bg-[#D6F3EE] p-4 text-sm font-semibold text-[#111827]">
        <p>Best Method: <strong>{ore.method}</strong></p>
        <p className="text-xs text-[#374151] mt-1">{ore.reason}</p>
      </div>
    </div>
  );
}

interface DiagramLabel {
  label: string;
  definition: string;
}

const DIAGRAM_LABELS: Record<DiagramType, DiagramLabel[]> = {
  "gravitation-apple-moon": [
    { label: "Centre of Mass", definition: "Earth pulls every object vertically downward toward its geometric centre." },
    { label: "Moon Orbit", definition: "The Moon also falls toward Earth due to gravity, but its tangential speed keeps it in orbit." },
  ],
  "tides-earth-moon": [
    { label: "High Tide Bulge", definition: "Water directly facing and opposite the Moon bulges upward due to gravitational pull." },
    { label: "Low Tide", definition: "Water perpendicular to the Earth-Moon axis drops in level, creating low tide." },
  ],
  "circular-tangent": [
    { label: "Centripetal Force", definition: "Centre-seeking force pulling the stone inward along the string." },
    { label: "Tangent Velocity", definition: "If released, the stone flies off along the straight tangent perpendicular to the radius." },
  ],
  "kepler-ellipse": [
    { label: "Sun at Focus (F1)", definition: "Kepler's 1st Law: Planet orbits in an ellipse with the Sun at one of the two foci." },
    { label: "Equal Areas in Equal Time", definition: "Kepler's 2nd Law: The line joining planet and Sun sweeps equal areas in equal intervals." },
  ],
  "universal-gravitation": [
    { label: "Inverse Square (1/d²)", definition: "Doubling the distance between two masses reduces gravitational force to one-fourth." },
    { label: "Mutual Pull (F)", definition: "Both masses pull each other with equal and opposite gravitational force along the line joining their centres." },
  ],
  "free-fall": [
    { label: "Only Gravity Acts", definition: "True free fall occurs only in a vacuum where air resistance and buoyant force are absent." },
    { label: "g = 9.8 m/s²", definition: "Near Earth's surface, every freely falling object accelerates downward at 9.8 m/s²." },
  ],
  "periodic-triads": [
    { label: "Dobereiner's Triad", definition: "Atomic mass of the middle element is approximately the arithmetic mean of the other two." },
    { label: "Newlands' Octaves", definition: "Every eighth element shows properties similar to the first when arranged by atomic mass." },
  ],
  "modern-periodic-blocks": [
    { label: "s-Block (Groups 1–2)", definition: "Normal elements with 1 or 2 valence electrons in the outermost s-orbital." },
    { label: "p-Block (Groups 13–18)", definition: "Includes metals, nonmetals, metalloids (zig-zag line), and Noble Gases in Group 18." },
    { label: "d & f Blocks", definition: "d-block holds Transition elements (Groups 3–12); f-block holds Lanthanides & Actinides." },
  ],
  "periodic-trends": [
    { label: "Atomic Radius", definition: "Decreases across a period (left to right) due to higher nuclear charge; increases down a group." },
    { label: "Metallic Character", definition: "Tendency to lose electrons increases down a group and decreases left to right across a period." },
  ],
  "mass-conservation-flask": [
    { label: "Sealed Conical Flask", definition: "Total mass of reactants (CaCl₂ + Na₂SO₄) equals total mass of products (CaSO₄ + 2NaCl)." },
    { label: "White Precipitate", definition: "Insoluble barium/calcium sulphate forms without changing total mass in the closed flask." },
  ],
  "equation-balancer": [
    { label: "Coefficients Only", definition: "Always change whole-number coefficients in front of formulas—never alter chemical subscripts." },
    { label: "Atom Count Check", definition: "Every element must have identical atom counts on the reactant (LHS) and product (RHS) sides." },
  ],
  "reaction-types": [
    { label: "Combination / Decomposition", definition: "Two reactants combine into one product, or one compound breaks into simpler substances." },
    { label: "Displacement / Double Displacement", definition: "A more reactive element replaces a less reactive one, or ions are exchanged." },
  ],
  "redox-rusting": [
    { label: "Anode (Oxidation)", definition: "Iron loses electrons: Fe → Fe²⁺ + 2e⁻ at the centre of the water drop." },
    { label: "Cathode (Reduction)", definition: "Oxygen accepts electrons with H⁺ ions to form water; Fe²⁺ oxidises to Fe₂O₃·H₂O rust." },
  ],
  "joule-heating": [
    { label: "H = I²Rt", definition: "Heat produced in a resistor is proportional to I², resistance R, and time t." },
    { label: "Nichrome Coil", definition: "High-resistivity alloy that glows red hot without oxidising easily in heaters and irons." },
  ],
  "solenoid-field": [
    { label: "Uniform Interior Field", definition: "Magnetic field lines inside a current-carrying solenoid are parallel and uniform." },
    { label: "Bar Magnet Equivalent", definition: "One end acts as a North pole and the other as a South pole depending on current direction." },
  ],
  "electric-motor": [
    { label: "Split-Ring Commutator", definition: "Reverses current direction in the armature coil every half rotation so torque stays unidirectional." },
    { label: "Fleming's Left-Hand Rule", definition: "Thumb = Force, Forefinger = Magnetic Field, Middle finger = Current." },
  ],
  "ac-dc-wave": [
    { label: "Alternating Current (AC)", definition: "Reverses direction periodically (50 Hz in India = 100 direction reversals per second)." },
    { label: "Direct Current (DC)", definition: "Flows steadily in only one direction without reversing polarity." },
  ],
  "heat-phase-graph": [
    { label: "Flat Temperature Plateaus", definition: "Temperature stays constant at 0°C and 100°C while latent heat breaks intermolecular bonds." },
    { label: "Latent Heat", definition: "Hidden heat absorbed during melting (80 cal/g) or boiling (540 cal/g) without temperature rise." },
  ],
  "regelation-wire": [
    { label: "Pressure Melting", definition: "Weighted wire increases pressure, lowering ice's melting point below 0°C so the wire sinks." },
    { label: "Refreezing Above", definition: "Once pressure releases above the wire, water refreezes, leaving the ice block intact." },
  ],
  "anomalous-water": [
    { label: "4°C Density Peak", definition: "Water contracts when heated from 0°C to 4°C, reaching maximum density (1000 kg/m³) at 4°C." },
    { label: "Hope's Apparatus", definition: "Demonstrates 4°C water sinking to the bottom thermometer while 0°C ice forms at the top." },
  ],
  "calorimeter-exchange": [
    { label: "Heat Lost = Heat Gained", definition: "In an insulated calorimeter, heat lost by the hot object equals heat gained by water and calorimeter." },
    { label: "Specific Heat (c)", definition: "Heat energy needed to raise the temperature of unit mass (1 kg or 1 g) by 1°C." },
  ],
  "glass-slab-refraction": [
    { label: "Bending Toward Normal", definition: "Light entering denser glass from air slows down and bends toward the normal (i > r)." },
    { label: "Lateral Displacement", definition: "Emergent ray is parallel to the incident ray (e = i) but shifted sideways." },
  ],
  "prism-dispersion": [
    { label: "ROYGBIV Spectrum", definition: "White light splits into 7 colours because glass has slightly different refractive indices for each colour." },
    { label: "Violet Bends Most", definition: "Red light has the longest wavelength and bends least; Violet has the shortest and bends most." },
  ],
  "total-internal-reflection": [
    { label: "Critical Angle (i_c)", definition: "Angle of incidence in denser medium for which the refracted ray grazes along the boundary (r = 90°)." },
    { label: "Total Internal Reflection", definition: "When i > i_c, 100% of light reflects back into the denser medium with no refraction." },
  ],
  "convex-ray-diagram": [
    { label: "Principal Focus (F₁, F₂)", definition: "Parallel rays converge at F₂ after passing through a convex lens." },
    { label: "Optical Centre (O)", definition: "Ray passing through O goes straight without any deviation." },
  ],
  "eye-defects": [
    { label: "Myopia (Concave Lens)", definition: "Image forms in front of the retina; diverging concave lens shifts focus back onto the retina." },
    { label: "Hypermetropia (Convex Lens)", definition: "Image forms behind the retina; converging convex lens brings near-object focus onto the retina." },
  ],
  "reactivity-series": [
    { label: "High Reactivity (K, Na, Ca)", definition: "React vigorously even with cold water and are extracted by electrolysis." },
    { label: "Low Reactivity (Cu, Ag, Au)", definition: "Found in free/native state or as simple sulphides; cannot displace H₂ from dilute acids." },
  ],
  "froth-floatation": [
    { label: "Hydrophobic Sulphide Ore", definition: "Pine oil wets sulphide ore particles, which attach to air bubbles and float in the froth." },
    { label: "Hydrophilic Gangue", definition: "Earthy impurities get wetted by water and settle at the bottom of the tank." },
  ],
  "math-step-flow": [
    { label: "1. Given", definition: "List all known values and coefficients clearly before solving." },
    { label: "2. Formula", definition: "Write the standard Maharashtra SSC formula and substitute carefully." },
    { label: "3. Final Answer", definition: "Compute the result and include proper units or conclusion." },
  ],
  "central-dogma": [
    { label: "Transcription", definition: "mRNA is synthesized from a DNA template inside the nucleus using RNA polymerase." },
    { label: "Translation", definition: "Ribosomes read mRNA triplet codons; tRNA brings matching amino acids to form a protein." },
  ],
  "cellular-respiration-atp": [
    { label: "Glycolysis (2 ATP)", definition: "Occurs in the cytoplasm; glucose splits into two molecules of pyruvic acid." },
    { label: "Krebs + ETC (36 ATP)", definition: "Occurs in mitochondria; NADH₂ and FADH₂ donate electrons to generate 38 total ATP." },
  ],
  "green-energy-solar": [
    { label: "Photovoltaic Effect", definition: "Silicon solar cells directly convert sunlight into DC electricity without turbines." },
    { label: "Inverter (DC → AC)", definition: "Converts DC power from solar panels into AC power for homes and the electric grid." },
  ],
  "food-chain-trophic": [
    { label: "10% Energy Law", definition: "Only about 10% of energy passes from one trophic level to the next; 90% is lost as heat." },
    { label: "Producers", definition: "Green plants capture solar energy by photosynthesis to anchor the entire food chain." },
  ],
  "disaster-management-cycle": [
    { label: "Preparedness & Mitigation", definition: "Mock drills, early warnings, and planning before a disaster strikes." },
    { label: "Response & Recovery", definition: "Immediate rescue (112/108), first aid, and long-term rehabilitation." },
  ],
  "algebra-linear-graph": [
    { label: "Intersecting Lines", definition: "Each linear equation plots a straight line; their intersection point (x, y) is the unique solution." },
    { label: "Cramer's Rule", definition: "Uses determinants D, Dx, Dy to compute x = Dx/D and y = Dy/D cleanly." },
  ],
  "algebra-quadratic-parabola": [
    { label: "Parabola Curve", definition: "The graph of y = ax² + bx + c is a U-shaped curve opening upward (a > 0) or downward (a < 0)." },
    { label: "Roots & Discriminant", definition: "Where the curve crosses the x-axis gives the real roots; Δ = b² − 4ac decides how many roots exist." },
  ],
  "algebra-ap-jumps": [
    { label: "Common Difference (d)", definition: "Every consecutive step jumps by the exact same constant d." },
    { label: "nth Term (tn)", definition: "tn = a + (n − 1)d lets you jump directly to any term in the progression." },
  ],
  "algebra-probability-spinner": [
    { label: "Sample Space (S)", definition: "All equally likely outcomes of the spinner or die (e.g., {1, 2, 3, 4, 5, 6})." },
    { label: "Probability P(E)", definition: "P(E) = n(E) / n(S), always between 0 and 1." },
  ],
};

export function InteractiveModel({
  diagramType,
  diagramTitle,
  diagramCaption,
  simulationType,
  simulationTitle,
}: InteractiveModelProps) {
  const labels = DIAGRAM_LABELS[diagramType] ?? [];
  const [selectedLabelIdx, setSelectedLabelIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [resetKey, setResetKey] = useState<number>(0);
  const activeLabel = labels[selectedLabelIdx] ?? null;

  const handleReset = () => {
    setResetKey((k) => k + 1);
    setSelectedLabelIdx(0);
    setIsPlaying(true);
  };

  return (
    <div className="space-y-5">
      {/* Animated Textbook Diagram */}
      <div className="rounded-3xl bg-white border border-[#F0E8E0] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-[#111827] flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#FF8C69]" />
            {diagramTitle}
          </h4>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? "Pause animation" : "Play animation"}
              className="inline-flex items-center gap-1 rounded-full bg-[#111827] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#374151] transition-colors"
            >
              {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              <span>{isPlaying ? "Pause" : "Play"}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset model"
              className="inline-flex items-center gap-1 rounded-full border border-[#E5E7EB] bg-white px-3 py-1 text-[11px] font-bold text-[#374151] hover:bg-[#F3ECE6] transition-colors"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <TextbookDiagramSVG key={`diag-${resetKey}`} type={diagramType} isPlaying={isPlaying} />

        {labels.length > 0 && (
          <div className="rounded-2xl bg-[#FFF8F2] border border-[#F0E8E0] p-3.5 space-y-2.5">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#9A3412]">
              Tap a Diagram Label to Inspect
            </p>
            <div className="flex flex-wrap gap-2">
              {labels.map((item, idx) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setSelectedLabelIdx(idx)}
                  aria-pressed={selectedLabelIdx === idx}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                    selectedLabelIdx === idx
                      ? "bg-[#111827] text-white"
                      : "bg-white border border-[#E5E7EB] text-[#374151] hover:bg-[#F3ECE6]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            {activeLabel && (
              <p className="text-xs sm:text-sm font-medium text-[#1F2937] leading-[1.6]">
                <strong className="text-[#111827]">{activeLabel.label}: </strong>
                {activeLabel.definition}
              </p>
            )}
          </div>
        )}

        <p className="text-xs sm:text-sm font-medium text-[#4B5563] leading-[1.6]">
          {diagramCaption}
        </p>
      </div>

      {/* Interactive Simulation */}
      <div
        id="interactive-simulation-box"
        data-demo="interactive-model"
        className="rounded-3xl bg-white border border-[#F0E8E0] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-[#111827] flex items-center gap-2">
            <Sliders className="h-4 w-4 text-[#2E8B57]" />
            {simulationTitle}
          </h4>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex items-center gap-1 rounded-full bg-[#E8F8EE] px-2.5 py-1 text-[11px] font-bold text-[#237A4B] hover:bg-[#D1FAE5] transition-colors"
            >
              {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              <span>{isPlaying ? "Live" : "Paused"}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-full border border-[#E5E7EB] bg-white px-2.5 py-1 text-[11px] font-bold text-[#374151] hover:bg-[#F3ECE6] transition-colors"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <InteractiveSimulation key={resetKey} type={simulationType} isPlaying={isPlaying} />
      </div>
    </div>
  );
}
