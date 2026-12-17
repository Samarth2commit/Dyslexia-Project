"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ExternalLink, Pause, Play, Sparkles } from "lucide-react";
import {
  AnimationStep,
  GlossaryTerm,
  MicroCard,
  OnlineVisualReference,
  VisualSource,
} from "@/types/udl";

interface ConceptDiagramProps {
  type: MicroCard["visualDiagramType"];
  isLightTint?: boolean;
}

export function ConceptDiagram({ type, isLightTint = true }: ConceptDiagramProps) {
  const strokeMain = isLightTint ? "#5A6B61" : "#9BB0A4";
  const textFill = isLightTint ? "#11221A" : "#FBF8F1";
  const mutedFill = isLightTint ? "#5A6B61" : "#B8C7BE";
  const boxFill = isLightTint ? "#FBF8F1" : "#0F2119";

  if (type === "glycolysis") {
    return (
      <svg viewBox="0 0 360 130" className="w-full h-32" role="img" aria-label="Glycolysis splits one 6-carbon glucose into two 3-carbon pyruvates and 2 ATP">
        <rect x="16" y="34" width="94" height="58" rx="14" fill={boxFill} stroke="#2F6B4F" strokeWidth="1.6" />
        <text x="63" y="56" textAnchor="middle" fill={textFill} fontSize="11" fontWeight="700">Glucose (6C)</text>
        <g transform="translate(27, 68)">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle key={i} cx={i * 12 + 6} cy="6" r="4.5" fill="#2F6B4F" />
          ))}
        </g>

        <path d="M122 63 L165 63" stroke={strokeMain} strokeWidth="2" strokeDasharray="4 3" />
        <polygon points="165,58 175,63 165,68" fill="#D97757" />
        <text x="146" y="51" textAnchor="middle" fill="#D97757" fontSize="10" fontWeight="600">Split</text>

        <rect x="184" y="18" width="92" height="38" rx="12" fill={boxFill} stroke="#4A8B68" strokeWidth="1.5" />
        <text x="230" y="35" textAnchor="middle" fill={textFill} fontSize="10.5" fontWeight="600">Pyruvate (3C)</text>
        <g transform="translate(210, 42)">
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={i * 14 + 6} cy="4" r="3.5" fill="#4A8B68" />
          ))}
        </g>

        <rect x="184" y="70" width="92" height="38" rx="12" fill={boxFill} stroke="#4A8B68" strokeWidth="1.5" />
        <text x="230" y="87" textAnchor="middle" fill={textFill} fontSize="10.5" fontWeight="600">Pyruvate (3C)</text>
        <g transform="translate(210, 94)">
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={i * 14 + 6} cy="4" r="3.5" fill="#4A8B68" />
          ))}
        </g>

        <rect x="290" y="43" width="56" height="40" rx="12" fill="rgba(243, 200, 83, 0.22)" stroke="#D99B26" strokeWidth="1.5" />
        <text x="318" y="61" textAnchor="middle" fill="#B7791F" fontSize="11" fontWeight="700">+2 ATP</text>
        <text x="318" y="75" textAnchor="middle" fill={mutedFill} fontSize="9">Quick Energy</text>
      </svg>
    );
  }

  if (type === "mitochondria") {
    return (
      <svg viewBox="0 0 360 130" className="w-full h-32" role="img" aria-label="Mitochondria uses pyruvate and oxygen to produce 36 ATP">
        <rect x="92" y="20" width="176" height="90" rx="45" fill={boxFill} stroke="#2F6B4F" strokeWidth="2" />
        <path
          d="M116 65 Q130 35 148 65 T180 65 T212 65 T244 65"
          fill="none"
          stroke="#D97757"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <text x="180" y="39" textAnchor="middle" fill={textFill} fontSize="10.5" fontWeight="700">Mitochondria</text>
        <text x="180" y="96" textAnchor="middle" fill={mutedFill} fontSize="9.5">Power Station</text>

        <rect x="10" y="30" width="66" height="28" rx="10" fill={boxFill} stroke="#4A8B68" strokeWidth="1.3" />
        <text x="43" y="48" textAnchor="middle" fill={textFill} fontSize="10">Pyruvate</text>
        <rect x="10" y="70" width="66" height="28" rx="10" fill={boxFill} stroke="#D97757" strokeWidth="1.3" />
        <text x="43" y="88" textAnchor="middle" fill={textFill} fontSize="10">+ Oxygen</text>
        <path d="M78 44 L92 54 M78 84 L92 74" stroke={strokeMain} strokeWidth="1.5" />

        <path d="M268 65 L284 65" stroke="#D99B26" strokeWidth="2" />
        <rect x="286" y="38" width="64" height="54" rx="14" fill="rgba(243, 200, 83, 0.22)" stroke="#D99B26" strokeWidth="1.5" />
        <text x="318" y="61" textAnchor="middle" fill="#B7791F" fontSize="12" fontWeight="700">~36 ATP</text>
        <text x="318" y="77" textAnchor="middle" fill={mutedFill} fontSize="9">+ CO2 & H2O</text>
      </svg>
    );
  }

  if (type === "atp-cycle") {
    return (
      <svg viewBox="0 0 360 130" className="w-full h-32" role="img" aria-label="ATP acts as a rechargeable energy coin">
        <rect x="24" y="36" width="110" height="56" rx="14" fill="rgba(243, 200, 83, 0.2)" stroke="#D99B26" strokeWidth="1.6" />
        <text x="79" y="59" textAnchor="middle" fill="#B7791F" fontSize="12" fontWeight="700">ATP (Charged)</text>
        <text x="79" y="76" textAnchor="middle" fill={mutedFill} fontSize="9.5">3 Phosphates</text>

        <path d="M142 48 Q180 20 218 48" fill="none" stroke="#2F6B4F" strokeWidth="2" />
        <polygon points="215,43 224,50 213,52" fill="#2F6B4F" />
        <text x="180" y="25" textAnchor="middle" fill="#2F6B4F" fontSize="9.5" fontWeight="600">Cell Work</text>

        <path d="M218 82 Q180 110 142 82" fill="none" stroke="#D97757" strokeWidth="2" />
        <polygon points="145,87 136,80 147,78" fill="#D97757" />
        <text x="180" y="114" textAnchor="middle" fill="#D97757" fontSize="9.5" fontWeight="600">Recharged by Food</text>

        <rect x="226" y="36" width="110" height="56" rx="14" fill={boxFill} stroke={strokeMain} strokeWidth="1.5" />
        <text x="281" y="59" textAnchor="middle" fill={textFill} fontSize="12" fontWeight="700">ADP (Spent)</text>
        <text x="281" y="76" textAnchor="middle" fill={mutedFill} fontSize="9.5">2 Phosphates</text>
      </svg>
    );
  }

  if (type === "enzyme-lock") {
    return (
      <svg viewBox="0 0 360 130" className="w-full h-32" role="img" aria-label="Substrate fits into enzyme active site like a key in a lock">
        <path
          d="M28 28 H130 V48 L112 64 L130 80 V102 H28 Z"
          fill={boxFill}
          stroke="#2F6B4F"
          strokeWidth="2"
        />
        <text x="72" y="69" textAnchor="middle" fill={textFill} fontSize="11" fontWeight="700">Enzyme</text>

        <path
          d="M174 44 H228 V84 H174 L156 64 Z"
          fill="rgba(243, 200, 83, 0.22)"
          stroke="#D99B26"
          strokeWidth="1.8"
        />
        <text x="196" y="68" textAnchor="middle" fill="#B7791F" fontSize="10.5" fontWeight="700">Substrate</text>

        <path d="M242 64 L268 64" stroke={strokeMain} strokeWidth="2" />
        <polygon points="266,59 276,64 266,69" fill="#2F6B4F" />

        <rect x="284" y="30" width="56" height="28" rx="10" fill="rgba(47, 107, 79, 0.14)" stroke="#2F6B4F" strokeWidth="1.5" />
        <text x="312" y="48" textAnchor="middle" fill="#2F6B4F" fontSize="10" fontWeight="600">Part A</text>
        <rect x="284" y="70" width="56" height="28" rx="10" fill="rgba(47, 107, 79, 0.14)" stroke="#2F6B4F" strokeWidth="1.5" />
        <text x="312" y="88" textAnchor="middle" fill="#2F6B4F" fontSize="10" fontWeight="600">Part B</text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 360 130" className="w-full h-32" role="img" aria-label="Water moves across semi-permeable membrane toward higher solute concentration">
      <rect x="18" y="20" width="145" height="90" rx="14" fill={boxFill} stroke="#4A8B68" strokeWidth="1.3" />
      <text x="90" y="38" textAnchor="middle" fill="#2F6B4F" fontSize="10" fontWeight="700">More Water</text>
      {[36, 60, 88, 118, 48, 78, 108, 136].map((cx, i) => (
        <circle key={i} cx={cx} cy={i < 4 ? 60 : 86} r="5" fill="#4A8B68" opacity="0.85" />
      ))}

      <line x1="180" y1="16" x2="180" y2="114" stroke="#13281F" strokeWidth="3" strokeDasharray="6 6" />
      <path d="M156 65 L204 65" stroke="#D97757" strokeWidth="2.5" />
      <polygon points="200,60 212,65 200,70" fill="#D97757" />

      <rect x="197" y="20" width="145" height="90" rx="14" fill={boxFill} stroke="#D99B26" strokeWidth="1.3" />
      <text x="270" y="38" textAnchor="middle" fill="#B7791F" fontSize="10" fontWeight="700">Crowded Solutes</text>
      {[225, 255, 285, 315, 240, 270, 300].map((cx, i) => (
        <circle key={i} cx={cx} cy={i < 4 ? 62 : 88} r="8" fill="#F3C853" opacity="0.85" />
      ))}
    </svg>
  );
}

interface ParsedFlowNode {
  id: string;
  label: string;
}

function parseMermaidFlowchart(code: string): ParsedFlowNode[] {
  const nodes: ParsedFlowNode[] = [];
  const seen = new Set<string>();
  const regex = /([A-Za-z0-9_]+)\[([^\]]+)\]/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(code)) !== null) {
    const id = match[1];
    const label = match[2].trim();
    if (!seen.has(id)) {
      seen.add(id);
      nodes.push({ id, label });
    }
  }
  return nodes;
}

interface ConceptVisualPanelProps {
  title: string;
  visualDiagramUrl?: string;
  visualSource?: VisualSource;
  mermaidCode?: string;
  animationSteps?: AnimationStep[];
  autoAnimateDiagram?: boolean;
  onlineVisualReference?: OnlineVisualReference | null;
  onStepInteract?: () => void;
}

export function ConceptVisualPanel({
  title,
  visualDiagramUrl,
  visualSource,
  mermaidCode,
  animationSteps = [],
  autoAnimateDiagram = false,
  onlineVisualReference,
  onStepInteract,
}: ConceptVisualPanelProps) {
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(autoAnimateDiagram);
  const [imgFailed, setImgFailed] = useState<boolean>(false);

  useEffect(() => {
    setActiveStepIdx(0);
    setImgFailed(false);
    setIsPlaying(autoAnimateDiagram);
  }, [title, visualDiagramUrl, mermaidCode, autoAnimateDiagram]);

  useEffect(() => {
    if (!isPlaying || animationSteps.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveStepIdx((prev) => (prev + 1) % animationSteps.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [isPlaying, animationSteps.length]);

  const parsedNodes = useMemo(() => {
    const fromMermaid = mermaidCode ? parseMermaidFlowchart(mermaidCode) : [];
    if (fromMermaid.length > 0) return fromMermaid;
    return animationSteps.map((s) => ({
      id: s.nodeId || String(s.step),
      label: s.title,
    }));
  }, [mermaidCode, animationSteps]);

  const showOnlineImage =
    visualSource === "online_image" && Boolean(visualDiagramUrl) && !imgFailed;
  const activeStep = animationSteps[activeStepIdx];

  return (
    <div className="rounded-3xl bg-white border border-[#E6E0D4] p-5 space-y-4 shadow-[0_2px_12px_rgba(17,34,26,0.03)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#2F6B4F]">
            {showOnlineImage ? "Visual Diagram + Step Animator" : "Interactive Step Flowchart"}
          </span>
          <h3 className="text-base font-bold text-[#11221A]">{title}</h3>
        </div>

        <div className="flex items-center gap-2">
          {animationSteps.length > 1 && (
            <button
              type="button"
              onClick={() => {
                if (!isPlaying) {
                  setActiveStepIdx((prev) => (prev + 1) % animationSteps.length);
                }
                setIsPlaying((v) => !v);
                onStepInteract?.();
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-bold transition-colors cursor-pointer ${
                isPlaying
                  ? "bg-[#13281F] border-[#13281F] text-[#F3C853]"
                  : "bg-[#FBF8F1] border-[#E6E0D4] text-[#11221A] hover:bg-[#F4EFE4]"
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  Pause Animation
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-[#2F6B4F]" />
                  Animate Steps
                </>
              )}
            </button>
          )}
          {onlineVisualReference?.url && (
            <a
              href={onlineVisualReference.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#DCE8D5]/70 text-[11px] font-semibold text-[#11221A] hover:bg-[#DCE8D5]"
            >
              {onlineVisualReference.source}
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>

      {showOnlineImage && (
        <div className="rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] p-4 flex items-center justify-center overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={visualDiagramUrl}
            alt={`${title} visual diagram`}
            onError={() => setImgFailed(true)}
            className="max-h-56 w-auto object-contain rounded-xl"
          />
        </div>
      )}

      {parsedNodes.length > 0 && (
        <div className="rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] p-4 overflow-x-auto space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            {parsedNodes.map((node, idx) => {
              const isActive = activeStep?.nodeId === node.id || activeStepIdx === idx;
              return (
                <React.Fragment key={node.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setActiveStepIdx(Math.min(idx, Math.max(0, animationSteps.length - 1)));
                      onStepInteract?.();
                    }}
                    className={`px-4 py-2.5 rounded-2xl border text-left transition-all duration-300 cursor-pointer ${
                      isActive
                        ? "bg-[#13281F] border-[#13281F] text-[#FBF8F1] ring-2 ring-[#F3C853]/80 scale-[1.03] shadow-sm"
                        : "bg-white border-[#E6E0D4] text-[#11221A] hover:border-[#2F6B4F]"
                    }`}
                  >
                    <span
                      className={`block text-[10px] font-bold uppercase tracking-wider ${
                        isActive ? "text-[#F3C853]" : "text-[#2F6B4F]"
                      }`}
                    >
                      Step {idx + 1}
                    </span>
                    <span className="text-xs font-bold">{node.label}</span>
                  </button>
                  {idx < parsedNodes.length - 1 && (
                    <span
                      className={`font-bold text-sm transition-colors ${
                        idx < activeStepIdx ? "text-[#2F6B4F]" : "text-[#C4CFC8]"
                      }`}
                    >
                      →
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </div>
          {animationSteps.length > 1 && (
            <div className="h-1.5 rounded-full bg-[#E6E0D4] overflow-hidden">
              <div
                className="h-full bg-[#2F6B4F] transition-all duration-500"
                style={{
                  width: `${Math.round(((activeStepIdx + 1) / animationSteps.length) * 100)}%`,
                }}
              />
            </div>
          )}
        </div>
      )}

      {activeStep && (
        <div className="rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-bold text-[#11221A]">
              Step {activeStep.step}: {activeStep.title}
            </p>
            <p className="text-xs text-[#5A6B61]">{activeStep.caption}</p>
            <p className="text-xs text-[#2F6B4F] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#D99B26] shrink-0" />
              <span>{activeStep.analogy}</span>
            </p>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {animationSteps.map((s, i) => (
              <button
                key={s.step}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setActiveStepIdx(i);
                  onStepInteract?.();
                }}
                className={`w-7 h-7 rounded-full text-[11px] font-bold border cursor-pointer ${
                  i === activeStepIdx
                    ? "bg-[#13281F] border-[#13281F] text-[#F3C853]"
                    : "bg-white border-[#E6E0D4] text-[#5A6B61]"
                }`}
              >
                {s.step}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function GlossaryMiniIcon({ type }: { type: GlossaryTerm["visualType"] }) {
  switch (type) {
    case "battery":
      return (
        <svg viewBox="0 0 40 40" className="w-10 h-10 shrink-0">
          <rect x="6" y="10" width="24" height="20" rx="5" fill="#13281F" stroke="#2F6B4F" strokeWidth="2" />
          <rect x="30" y="16" width="4" height="8" rx="1" fill="#2F6B4F" />
          <path d="M19 14 L14 21 H19 L17 26 L23 19 H18 Z" fill="#F3C853" />
        </svg>
      );
    case "membrane":
      return (
        <svg viewBox="0 0 40 40" className="w-10 h-10 shrink-0">
          <line x1="20" y1="6" x2="20" y2="34" stroke="#2F6B4F" strokeWidth="2.5" strokeDasharray="4 4" />
          <circle cx="11" cy="20" r="3.5" fill="#4A8B68" />
          <circle cx="29" cy="20" r="5" fill="#F3C853" />
        </svg>
      );
    case "sunlight":
      return (
        <svg viewBox="0 0 40 40" className="w-10 h-10 shrink-0">
          <circle cx="20" cy="20" r="7" fill="#F3C853" />
          <path d="M20 5 V9 M20 31 V35 M5 20 H9 M31 20 H35" stroke="#D99B26" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 40 40" className="w-10 h-10 shrink-0">
          <circle cx="14" cy="20" r="7" fill="#4A8B68" opacity="0.8" />
          <circle cx="26" cy="20" r="7" fill="#D97757" opacity="0.8" />
        </svg>
      );
  }
}
