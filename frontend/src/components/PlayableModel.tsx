"use client";

import React, { useState } from "react";
import { Sliders, Play, RotateCcw, Sparkles } from "lucide-react";
import { AnimationStep } from "@/types/udl";

interface PlayableModelProps {
  conceptTitle: string;
  conceptId: string;
  animationSteps?: AnimationStep[];
}

export function PlayableModel({
  conceptTitle,
  conceptId,
  animationSteps = [],
}: PlayableModelProps) {
  const lower = `${conceptId} ${conceptTitle}`.toLowerCase();

  if (lower.includes("photo")) {
    return <PhotosynthesisPlayableModel />;
  }
  if (lower.includes("packet")) {
    return <PacketSwitchingPlayableModel />;
  }
  if (lower.includes("dns")) {
    return <DnsPlayableModel />;
  }
  if (lower.includes("tcp") || lower.includes("handshake")) {
    return <TcpHandshakePlayableModel />;
  }
  if (lower.includes("osmosis")) {
    return <OsmosisPlayableModel />;
  }
  if (lower.includes("electric") || lower.includes("current") || lower.includes("circuit")) {
    return <ElectricCurrentPlayableModel />;
  }
  if (lower.includes("refract") || lower.includes("light") || lower.includes("lens")) {
    return <RefractionPlayableModel />;
  }
  return <GenericInteractiveModel title={conceptTitle} steps={animationSteps} />;
}

function PhotosynthesisPlayableModel() {
  const [stage, setStage] = useState<number>(0); // 0: Seed, 1: Sprout, 2: Leaf Zoom, 3: Photosynthesis
  const [autoAnimate, setAutoAnimate] = useState<boolean>(true);
  const [sunlight, setSunlight] = useState<number>(75);
  const [water, setWater] = useState<number>(70);
  const [co2, setCo2] = useState<number>(65);

  React.useEffect(() => {
    if (!autoAnimate) return;
    const id = window.setInterval(() => {
      setStage((s) => (s + 1) % 4);
    }, 2600);
    return () => window.clearInterval(id);
  }, [autoAnimate]);

  const limiting = Math.min(sunlight, water, co2);
  const rate = Math.round(
    (sunlight * 0.4 + water * 0.3 + co2 * 0.3) * (limiting < 20 ? 0.4 : 1)
  );
  const glucoseCount = Math.max(1, Math.round(rate / 20));
  const oxygenBubbles = Math.max(1, Math.round(rate / 16));

  const stageMeta = [
    {
      label: "1. Seed in Soil",
      note: "A dormant seed settles into moist soil and absorbs water to wake up.",
    },
    {
      label: "2. Germination & Sprout",
      note: "Roots anchor downward while a green stem reaches up toward the sun.",
    },
    {
      label: "3. Zoom Into Leaf",
      note: "Zooming inside the leaf reveals green chlorophyll-packed chloroplasts.",
    },
    {
      label: "4. Photosynthesis Active",
      note:
        limiting < 25
          ? "One ingredient is low! Raise the lowest slider to boost sugar & O2."
          : `Chloroplasts turn sunlight (${sunlight}%), water (${water}%), and CO2 (${co2}%) into ${glucoseCount} Glucose + ${oxygenBubbles} O2!`,
    },
  ];

  return (
    <div className="rounded-3xl bg-white border border-[#E6E0D4] p-5 space-y-4 shadow-[0_2px_12px_rgba(17,34,26,0.03)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#2F6B4F]">
            Interactive Playable Model · Seed → Germination → Leaf Zoom → Photosynthesis
          </span>
          <h3 className="text-base font-bold text-[#11221A]">
            Watch Growth &amp; Modulate Photosynthesis Live
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoAnimate((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-bold cursor-pointer ${
              autoAnimate
                ? "bg-[#13281F] border-[#13281F] text-[#F3C853]"
                : "bg-[#FBF8F1] border-[#E6E0D4] text-[#11221A]"
            }`}
          >
            <Play className="w-3 h-3" />
            {autoAnimate ? "Animating Growth" : "Play Growth"}
          </button>
          <button
            type="button"
            onClick={() => {
              setStage(0);
              setAutoAnimate(true);
              setSunlight(75);
              setWater(70);
              setCo2(65);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FBF8F1] border border-[#E6E0D4] text-xs font-semibold text-[#5A6B61] hover:text-[#11221A] cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        </div>
      </div>

      {/* Stage Selector Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {stageMeta.map((st, idx) => (
          <button
            key={st.label}
            type="button"
            onClick={() => {
              setAutoAnimate(false);
              setStage(idx);
            }}
            className={`px-3 py-2 rounded-2xl border text-xs font-bold text-left transition-all cursor-pointer ${
              stage === idx
                ? "bg-[#13281F] border-[#13281F] text-[#F3C853]"
                : "bg-[#FBF8F1] border-[#E6E0D4] text-[#5A6B61] hover:text-[#11221A]"
            }`}
          >
            {st.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Multi-Stage Animated SVG */}
        <div className="md:col-span-7 rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] p-4">
          <svg
            viewBox="0 0 360 165"
            className="w-full h-44"
            role="img"
            aria-label={`Photosynthesis stage ${stage + 1} of 4: ${stageMeta[stage].label}`}
          >
            {/* Sun */}
            <circle
              cx="44"
              cy="32"
              r={10 + sunlight * 0.09}
              fill="#F3C853"
              opacity={0.35 + sunlight / 160}
            />
            <text x="44" y="62" textAnchor="middle" fill="#B7791F" fontSize="9" fontWeight="700">
              Sun {sunlight}%
            </text>

            {/* Soil Layer (Stages 0 & 1) */}
            {stage <= 1 && (
              <>
                <rect x="20" y="114" width="320" height="40" rx="12" fill="#3E2E23" />
                <text x="180" y="144" textAnchor="middle" fill="#D6C7B8" fontSize="9.5" fontWeight="600">
                  Moist Soil (Water: {water}%)
                </text>
              </>
            )}

            {/* Stage 0: Seed dropping into soil */}
            {stage === 0 && (
              <g>
                <ellipse cx="180" cy="118" rx="14" ry="9" fill="#D99B26" stroke="#F3C853" strokeWidth="2" />
                <path d="M180 78 L180 102" stroke="#4A8B68" strokeWidth="2" strokeDasharray="3 3" />
                <circle cx="164" cy="108" r="3" fill="#2F6B4F" />
                <circle cx="196" cy="106" r="3" fill="#2F6B4F" />
                <text x="180" y="68" textAnchor="middle" fill="#11221A" fontSize="11" fontWeight="700">
                  Seed Absorbing Water
                </text>
              </g>
            )}

            {/* Stage 1: Germination & Sprouting */}
            {stage === 1 && (
              <g>
                {/* Roots */}
                <path d="M180 118 Q170 132 158 138 M180 118 Q190 132 204 136" stroke="#D99B26" strokeWidth="2" fill="none" />
                {/* Stem */}
                <path d="M180 118 L180 62" stroke="#2F6B4F" strokeWidth="4" strokeLinecap="round" />
                {/* Leaves */}
                <ellipse cx="162" cy="74" rx="18" ry="9" transform="rotate(-22 162 74)" fill="#4A8B68" />
                <ellipse cx="198" cy="68" rx="18" ry="9" transform="rotate(22 198 68)" fill="#2F6B4F" />
                {/* Zoom target ring */}
                <circle cx="198" cy="68" r="20" fill="none" stroke="#D97757" strokeWidth="1.8" strokeDasharray="4 3" />
                <text x="255" y="64" fill="#D97757" fontSize="9.5" fontWeight="700">
                  Zooming into leaf →
                </text>
              </g>
            )}

            {/* Stage 2: Zoom into Leaf / Chloroplast */}
            {stage === 2 && (
              <g>
                <ellipse cx="180" cy="86" rx="115" ry="52" fill="#DCE8D5" stroke="#2F6B4F" strokeWidth="2.5" />
                <line x1="80" y1="86" x2="280" y2="86" stroke="#2F6B4F" strokeWidth="2" />
                <rect x="135" y="54" width="90" height="64" rx="32" fill="#13281F" stroke="#F3C853" strokeWidth="2" />
                <text x="180" y="83" textAnchor="middle" fill="#FBF8F1" fontSize="10.5" fontWeight="700">
                  Chloroplast
                </text>
                <text x="180" y="99" textAnchor="middle" fill="#F3C853" fontSize="9">
                  Chlorophyll Inside
                </text>
              </g>
            )}

            {/* Stage 3: Full Photosynthesis Modulation */}
            {stage === 3 && (
              <g>
                {sunlight > 15 && (
                  <path
                    d="M58 38 L122 62 M54 48 L118 75"
                    stroke="#F3C853"
                    strokeWidth={Math.max(1.4, sunlight / 35)}
                    strokeDasharray="4 3"
                  />
                )}
                <rect
                  x="115"
                  y="32"
                  width="130"
                  height="96"
                  rx="48"
                  fill="#13281F"
                  stroke="#2F6B4F"
                  strokeWidth="2.5"
                />
                <text x="180" y="68" textAnchor="middle" fill="#FBF8F1" fontSize="11" fontWeight="700">
                  Leaf Factory
                </text>
                <text x="180" y="86" textAnchor="middle" fill="#F3C853" fontSize="13" fontWeight="800">
                  {rate}% Output
                </text>
                <text x="180" y="104" textAnchor="middle" fill="#B8C7BE" fontSize="9">
                  {glucoseCount} Glucose · {oxygenBubbles} O2
                </text>

                <text x="46" y="104" textAnchor="middle" fill="#2F6B4F" fontSize="9.5" fontWeight="700">
                  H2O {water}%
                </text>
                <text x="46" y="128" textAnchor="middle" fill="#5A6B61" fontSize="9.5" fontWeight="700">
                  CO2 {co2}%
                </text>
                <path d="M76 102 L114 92 M76 122 L114 104" stroke="#4A8B68" strokeWidth="1.8" />

                {Array.from({ length: oxygenBubbles }).map((_, i) => (
                  <circle
                    key={`o2-${i}`}
                    cx={270 + (i % 3) * 22}
                    cy={38 + Math.floor(i / 3) * 22}
                    r="7"
                    fill="#DCE8D5"
                    stroke="#2F6B4F"
                    strokeWidth="1.5"
                  />
                ))}
                <text x="302" y="104" textAnchor="middle" fill="#2F6B4F" fontSize="9.5" fontWeight="700">
                  O2 Bubbles ({oxygenBubbles})
                </text>
                <rect x="266" y="114" width="76" height="24" rx="8" fill="#F3C853" />
                <text x="304" y="130" textAnchor="middle" fill="#11221A" fontSize="10" fontWeight="800">
                  +{glucoseCount} Glucose
                </text>
              </g>
            )}
          </svg>
        </div>

        {/* Sliders */}
        <div className="md:col-span-5 space-y-3.5">
          {[
            { label: "Sunlight Intensity", value: sunlight, set: setSunlight, color: "accent-[#D99B26]" },
            { label: "Water Supply (H2O)", value: water, set: setWater, color: "accent-[#2F6B4F]" },
            { label: "Carbon Dioxide (CO2)", value: co2, set: setCo2, color: "accent-[#D97757]" },
          ].map((ctrl) => (
            <div key={ctrl.label} className="space-y-1">
              <div className="flex justify-between text-xs font-semibold text-[#11221A]">
                <span>{ctrl.label}</span>
                <span className="font-mono text-[#2F6B4F]">{ctrl.value}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={ctrl.value}
                aria-label={ctrl.label}
                onChange={(e) => {
                  setAutoAnimate(false);
                  setStage(3);
                  ctrl.set(Number(e.target.value));
                }}
                className={`w-full ${ctrl.color}`}
              />
            </div>
          ))}

          <div className="rounded-2xl bg-[#DCE8D5]/60 border border-[#B8CFA9] p-3 text-xs text-[#11221A] flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-[#2F6B4F] shrink-0 mt-0.5" />
            <span>{stageMeta[stage].note}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function PacketSwitchingPlayableModel() {
  const [step, setStep] = useState<number>(0);
  const [congested, setCongested] = useState<boolean>(false);
  const [autoPlay, setAutoPlay] = useState<boolean>(true);

  React.useEffect(() => {
    if (!autoPlay) return;
    const id = window.setInterval(() => setStep((s) => (s + 1) % 4), 2200);
    return () => window.clearInterval(id);
  }, [autoPlay]);

  const stages = [
    "Step 1 · Sender: Your laptop prepares the message 'HELLO' before splitting.",
    "Step 2 · Split into Packets: 'HELLO' is divided into numbered packets [P1], [P2], [P3].",
    congested
      ? "Step 3 · Smart Router Rerouting: Router A sees traffic on the main road and sends [P2] via Router B!"
      : "Step 3 · Router Hopping: Routers read each packet's destination and forward them along open links.",
    "Step 4 · Receiver Reassembly: The receiver checks packet numbers 1-2-3 and rebuilds 'HELLO'!",
  ];

  return (
    <div className="rounded-3xl bg-white border border-[#E6E0D4] p-5 space-y-4 shadow-[0_2px_12px_rgba(17,34,26,0.03)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#2F6B4F]">
            Interactive Simulation · Sender → Routers → Receiver
          </span>
          <h3 className="text-base font-bold text-[#11221A]">
            Watch Packets Travel &amp; Reroute Live
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoPlay((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
              autoPlay
                ? "bg-[#13281F] border-[#13281F] text-[#F3C853]"
                : "bg-[#FBF8F1] border-[#E6E0D4] text-[#11221A]"
            }`}
          >
            <Play className="w-3 h-3" />
            {autoPlay ? "Auto-Playing" : "Paused"}
          </button>
          <button
            type="button"
            onClick={() => setCongested((v) => !v)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
              congested
                ? "bg-[#D97757]/15 border-[#D97757] text-[#11221A]"
                : "bg-[#FBF8F1] border-[#E6E0D4] text-[#5A6B61]"
            }`}
          >
            {congested ? "Traffic Jam: ON" : "Simulate Traffic Jam"}
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoPlay(false);
              setStep((s) => (s + 1) % 4);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#2F6B4F] text-white text-xs font-bold cursor-pointer"
          >
            {step === 3 ? "Restart" : "Next Step"}
          </button>
        </div>
      </div>

      <div className="rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] p-4">
        <svg viewBox="0 0 420 155" className="w-full h-44">
          {/* Network Paths */}
          <line x1="78" y1="78" x2="185" y2="45" stroke={congested ? "#D97757" : "#2F6B4F"} strokeWidth="2.5" strokeDasharray={congested ? "5 4" : "none"} />
          <line x1="185" y1="45" x2="342" y2="78" stroke={congested ? "#D97757" : "#2F6B4F"} strokeWidth="2.5" strokeDasharray={congested ? "5 4" : "none"} />
          <line x1="78" y1="78" x2="185" y2="115" stroke="#2F6B4F" strokeWidth="2.5" />
          <line x1="185" y1="115" x2="342" y2="78" stroke="#2F6B4F" strokeWidth="2.5" />

          {/* Sender Icon (Laptop) */}
          <g>
            <rect x="20" y="54" width="56" height="36" rx="6" fill={step === 0 ? "#13281F" : "#FFFFFF"} stroke="#13281F" strokeWidth="2" />
            <rect x="14" y="90" width="68" height="7" rx="3" fill="#13281F" />
            <text x="48" y="76" textAnchor="middle" fill={step === 0 ? "#F3C853" : "#11221A"} fontSize="10" fontWeight="800">
              Sender
            </text>
          </g>

          {/* Router A (Top) */}
          <g>
            <circle cx="195" cy="45" r="22" fill={congested ? "#FEE2E2" : "#DCE8D5"} stroke={congested ? "#D97757" : "#2F6B4F"} strokeWidth="2" />
            <text x="195" y="42" textAnchor="middle" fill="#11221A" fontSize="9" fontWeight="800">
              Router A
            </text>
            <text x="195" y="54" textAnchor="middle" fill={congested ? "#C2410C" : "#2F6B4F"} fontSize="8" fontWeight="700">
              {congested ? "Busy!" : "Clear"}
            </text>
          </g>

          {/* Router B (Bottom Backup) */}
          <g>
            <circle cx="195" cy="115" r="22" fill="#DCE8D5" stroke="#2F6B4F" strokeWidth="2" />
            <text x="195" y="112" textAnchor="middle" fill="#11221A" fontSize="9" fontWeight="800">
              Router B
            </text>
            <text x="195" y="124" textAnchor="middle" fill="#2F6B4F" fontSize="8" fontWeight="700">
              Open
            </text>
          </g>

          {/* Receiver Icon (Server) */}
          <g>
            <rect x="342" y="50" width="58" height="54" rx="8" fill={step === 3 ? "#13281F" : "#FFFFFF"} stroke="#13281F" strokeWidth="2" />
            <text x="371" y="75" textAnchor="middle" fill={step === 3 ? "#F3C853" : "#11221A"} fontSize="10" fontWeight="800">
              Receiver
            </text>
            <text x="371" y="90" textAnchor="middle" fill={step === 3 ? "#DCE8D5" : "#5A6B61"} fontSize="8.5" fontWeight="700">
              {step === 3 ? "HELLO ✓" : "Waiting"}
            </text>
          </g>

          {/* Animated Packets */}
          {step === 1 && (
            <>
              <rect x="92" y="64" width="26" height="18" rx="5" fill="#F3C853" stroke="#13281F" strokeWidth="1.5" />
              <text x="105" y="76" textAnchor="middle" fontSize="9" fontWeight="800" fill="#11221A">P1</text>
              <rect x="122" y="64" width="26" height="18" rx="5" fill="#F3C853" stroke="#13281F" strokeWidth="1.5" />
              <text x="135" y="76" textAnchor="middle" fontSize="9" fontWeight="800" fill="#11221A">P2</text>
            </>
          )}
          {step === 2 && (
            <>
              <rect x="242" y={congested ? 98 : 42} width="28" height="18" rx="5" fill="#F3C853" stroke="#13281F" strokeWidth="1.5" />
              <text x="256" y={congested ? 110 : 54} textAnchor="middle" fontSize="9" fontWeight="800" fill="#11221A">P2</text>
              <rect x="268" y="88" width="28" height="18" rx="5" fill="#DCE8D5" stroke="#2F6B4F" strokeWidth="1.5" />
              <text x="282" y="100" textAnchor="middle" fontSize="9" fontWeight="800" fill="#11221A">P1</text>
            </>
          )}
        </svg>
      </div>

      <div className="rounded-2xl bg-[#13281F] text-[#FBF8F1] px-4 py-3 text-xs font-medium flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-[#F3C853] shrink-0" />
        <span>{stages[step]}</span>
      </div>
    </div>
  );
}

function DnsPlayableModel() {
  const [hop, setHop] = useState<number>(0);
  const hops = ["Browser", "Resolver", "Root Server", "IP Found: 93.184.216.34"];

  return (
    <div className="rounded-3xl bg-white border border-[#E6E0D4] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#2F6B4F]">
            Interactive Playable Model · DNS Lookup
          </span>
          <h3 className="text-base font-bold text-[#11221A]">
            Trace &ldquo;ryze.edu&rdquo; to its IP Address
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setHop((h) => (h + 1) % hops.length)}
          className="px-4 py-1.5 rounded-full bg-[#13281F] text-[#FBF8F1] text-xs font-bold cursor-pointer"
        >
          {hop === hops.length - 1 ? "Reset" : "Next Hop →"}
        </button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {hops.map((label, i) => (
          <div
            key={label}
            className={`p-3 rounded-2xl border text-xs font-bold text-center transition-all ${
              i <= hop
                ? "bg-[#13281F] border-[#13281F] text-[#F3C853]"
                : "bg-[#FBF8F1] border-[#E6E0D4] text-[#5A6B61]"
            }`}
          >
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}

function TcpHandshakePlayableModel() {
  const [step, setStep] = useState<number>(0);
  const labels = [
    "1. SYN: Client asks 'Can we talk?'",
    "2. SYN-ACK: Server replies 'Yes, ready!'",
    "3. ACK: Client confirms 'Great, sending data!'",
  ];
  return (
    <div className="rounded-3xl bg-white border border-[#E6E0D4] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#2F6B4F]">
            Interactive Playable Model · TCP Handshake
          </span>
          <h3 className="text-base font-bold text-[#11221A]">
            Step Through the 3-Way Connection
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setStep((s) => (s + 1) % 3)}
          className="px-4 py-1.5 rounded-full bg-[#13281F] text-[#FBF8F1] text-xs font-bold cursor-pointer"
        >
          Next Signal →
        </button>
      </div>
      <div className="rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] p-4 text-xs font-bold text-[#11221A]">
        {labels[step]}
      </div>
    </div>
  );
}

function OsmosisPlayableModel() {
  const [salt, setSalt] = useState<number>(70);
  return (
    <div className="rounded-3xl bg-white border border-[#E6E0D4] p-5 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#2F6B4F]">
            Interactive Playable Model · Water Flow
          </span>
          <h3 className="text-base font-bold text-[#11221A]">
            Add Salt Outside the Cell to Watch Water Move
          </h3>
        </div>
        <span className="text-xs font-mono font-bold text-[#2F6B4F]">{salt}% Salt</span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={salt}
        aria-label="Salt concentration outside cell"
        onChange={(e) => setSalt(Number(e.target.value))}
        className="w-full accent-[#2F6B4F]"
      />
      <p className="text-xs text-[#5A6B61]">
        {salt > 60
          ? "High salt outside: Water rushes OUT of the cell to balance both sides."
          : salt < 40
          ? "Low salt outside: Water flows INTO the cell."
          : "Balanced: Equal water moves in and out."}
      </p>
    </div>
  );
}

function GenericInteractiveModel({
  title,
  steps = [],
}: {
  title: string;
  steps?: AnimationStep[];
}) {
  const [activeStage, setActiveStage] = useState<number>(0);
  const [intensity, setIntensity] = useState<number>(60);

  const stageItems =
    steps.length > 0
      ? steps.map((s) => ({
          label: s.title,
          caption: s.caption,
          analogy: s.analogy,
        }))
      : [
          { label: "Input", caption: `Start with the core inputs of ${title}.`, analogy: "Opening the recipe." },
          { label: "Process", caption: `Observe how ${title} transforms those inputs.`, analogy: "Mixing the ingredients." },
          { label: "Check", caption: "Verify the key rule holds true.", analogy: "Checking the timer." },
          { label: "Output", caption: `See the final outcome of ${title}.`, analogy: "Serving the result." },
        ];

  const current = stageItems[activeStage] ?? stageItems[0];

  return (
    <div className="rounded-3xl bg-white border border-[#E6E0D4] p-5 space-y-4 shadow-[0_2px_12px_rgba(17,34,26,0.03)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-[#2F6B4F]" />
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#2F6B4F] block">
              Dynamic Playable Lab
            </span>
            <h3 className="text-sm font-bold text-[#11221A]">{title}</h3>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActiveStage((s) => (s + 1) % stageItems.length)}
          className="px-4 py-1.5 rounded-full bg-[#13281F] text-[#FBF8F1] text-xs font-bold cursor-pointer"
        >
          Step Forward →
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {stageItems.map((st, idx) => (
          <button
            key={st.label}
            type="button"
            onClick={() => setActiveStage(idx)}
            className={`py-2.5 px-3 rounded-2xl text-xs font-bold border text-left transition-all cursor-pointer ${
              idx === activeStage
                ? "bg-[#13281F] border-[#13281F] text-[#F3C853]"
                : "bg-[#FBF8F1] border-[#E6E0D4] text-[#5A6B61] hover:text-[#11221A]"
            }`}
          >
            {idx + 1}. {st.label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] p-3.5 space-y-2">
        <p className="text-xs font-semibold text-[#11221A]">{current.caption}</p>
        <p className="text-xs text-[#2F6B4F] flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#D99B26] shrink-0" />
          <span>{current.analogy}</span>
        </p>
        <div className="pt-1 flex items-center gap-3">
          <span className="text-[11px] font-semibold text-[#5A6B61] shrink-0">
            Simulation Pace: {intensity}%
          </span>
          <input
            type="range"
            min={20}
            max={100}
            value={intensity}
            aria-label="Simulation pace percentage"
            onChange={(e) => setIntensity(Number(e.target.value))}
            className="flex-1 accent-[#2F6B4F]"
          />
        </div>
      </div>
    </div>
  );
}

function ElectricCurrentPlayableModel() {
  const [voltage, setVoltage] = useState<number>(6);
  const [resistance, setResistance] = useState<number>(3);
  const current = (voltage / Math.max(1, resistance)).toFixed(1);

  return (
    <div className="rounded-3xl bg-white border border-[#E6E0D4] p-5 space-y-4 shadow-[0_2px_12px_rgba(17,34,26,0.03)]">
      <div>
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#2F6B4F]">
          Interactive Simulation · Ohm&apos;s Law &amp; Electric Current
        </span>
        <h3 className="text-base font-bold text-[#11221A]">
          Adjust Voltage &amp; Resistance to Watch Bulb Brightness
        </h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        <div className="rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] p-4 flex items-center justify-around">
          <div className="text-center">
            <div className="w-14 h-16 rounded-xl bg-[#13281F] text-[#F3C853] flex items-center justify-center font-extrabold text-sm mx-auto">
              {voltage}V
            </div>
            <p className="text-[11px] text-[#5A6B61] mt-1">Battery Push</p>
          </div>
          <div className="text-center">
            <div
              className="w-14 h-14 rounded-full mx-auto border-2 border-[#D99B26] transition-all"
              style={{
                backgroundColor: `rgba(243, 200, 83, ${Math.min(1, Number(current) / 4)})`,
                boxShadow: `0 0 ${Math.min(28, Number(current) * 6)}px rgba(243, 200, 83, 0.8)`,
              }}
            />
            <p className="text-[11px] font-bold text-[#11221A] mt-1">
              Current = {current} A
            </p>
          </div>
        </div>
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-xs font-semibold">
              <span>Voltage (V)</span>
              <span>{voltage} V</span>
            </div>
            <input type="range" min={1} max={12} value={voltage} onChange={(e) => setVoltage(Number(e.target.value))} className="w-full accent-[#2F6B4F]" />
          </div>
          <div>
            <div className="flex justify-between text-xs font-semibold">
              <span>Resistance (Ω)</span>
              <span>{resistance} Ω</span>
            </div>
            <input type="range" min={1} max={10} value={resistance} onChange={(e) => setResistance(Number(e.target.value))} className="w-full accent-[#D97757]" />
          </div>
        </div>
      </div>
    </div>
  );
}

function RefractionPlayableModel() {
  const [angle, setAngle] = useState<number>(40);
  const refracted = Math.round(angle * 0.68);

  return (
    <div className="rounded-3xl bg-white border border-[#E6E0D4] p-5 space-y-4 shadow-[0_2px_12px_rgba(17,34,26,0.03)]">
      <div>
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#2F6B4F]">
          Interactive Simulation · Refraction of Light
        </span>
        <h3 className="text-base font-bold text-[#11221A]">
          Tilt the Light Ray Entering Water
        </h3>
      </div>
      <div className="rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] p-4">
        <svg viewBox="0 0 360 140" className="w-full h-36">
          <rect x="0" y="70" width="360" height="70" fill="#DBEAFE" opacity="0.7" />
          <line x1="180" y1="8" x2="180" y2="132" stroke="#5A6B61" strokeDasharray="4 4" strokeWidth="1.5" />
          <line x1={180 - angle * 1.4} y1="12" x2="180" y2="70" stroke="#D99B26" strokeWidth="3.5" />
          <line x1="180" y1="70" x2={180 + refracted * 1.4} y2="130" stroke="#D97757" strokeWidth="3.5" />
          <text x="16" y="24" fontSize="10" fontWeight="700" fill="#11221A">Air (Fast)</text>
          <text x="16" y="124" fontSize="10" fontWeight="700" fill="#1D4ED8">Water (Slower → bends toward normal)</text>
        </svg>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-xs font-semibold text-[#11221A]">Incident Angle: {angle}°</span>
        <input type="range" min={10} max={70} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="flex-1 accent-[#2F6B4F]" />
        <span className="text-xs font-bold text-[#2F6B4F]">Refracted: {refracted}°</span>
      </div>
    </div>
  );
}
