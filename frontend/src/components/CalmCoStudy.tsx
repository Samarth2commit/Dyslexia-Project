"use client";

import React, { useState } from "react";
import { Users, VolumeX, Sparkles, Clock } from "lucide-react";
import { ConceptNode, CoStudyPeer } from "@/types/udl";

interface CalmCoStudyProps {
  peers: CoStudyPeer[];
  concepts: ConceptNode[];
}

export function CalmCoStudy({ peers, concepts }: CalmCoStudyProps) {
  const [joinedRoom, setJoinedRoom] = useState<boolean>(false);
  const [ambientMode, setAmbientMode] = useState<"rain" | "brown-noise" | "silent">("silent");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Quiet Co-Study Room */}
      <div className="lg:col-span-6 rounded-3xl bg-white border border-[#E6E0D4] p-6 space-y-4 shadow-[0_2px_12px_rgba(17,34,26,0.03)]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#2F6B4F]" />
            <h3 className="text-sm font-bold text-[#11221A]">
              Quiet Co-Study Room
            </h3>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#DCE8D5] text-[11px] font-semibold text-[#11221A]">
            <span className="w-2 h-2 rounded-full bg-[#2F6B4F] animate-calm-pulse" />
            {peers.length + (joinedRoom ? 1 : 0)} studying quietly
          </span>
        </div>

        <p className="text-xs text-[#5A6B61] leading-relaxed">
          Body-doubling without cameras, chat noise, or social comparison. Just calm shared presence.
        </p>

        <div className="space-y-2">
          {peers.map((peer) => (
            <div
              key={peer.id}
              className="rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] px-4 py-3 flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-bold text-[#11221A]">{peer.alias}</p>
                <p className="text-[11px] text-[#5A6B61]">{peer.focusTopic}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5A6B61]">
                <Clock className="w-3 h-3 text-[#2F6B4F]" />
                {peer.minutesQuiet}m
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1.5">
            {(
              [
                { id: "silent", label: "Silent" },
                { id: "brown-noise", label: "Soft Brown Noise" },
                { id: "rain", label: "Gentle Rain" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setAmbientMode(opt.id)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border cursor-pointer ${
                  ambientMode === opt.id
                    ? "bg-[#13281F] border-[#13281F] text-[#FBF8F1]"
                    : "bg-[#FBF8F1] border-[#E6E0D4] text-[#5A6B61]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setJoinedRoom((v) => !v)}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${
              joinedRoom
                ? "bg-[#DCE8D5] border border-[#B8CFA9] text-[#11221A]"
                : "bg-[#13281F] hover:bg-[#1B362A] text-[#FBF8F1]"
            }`}
          >
            {joinedRoom ? "In Quiet Room (Leave)" : "Join Quiet Presence"}
          </button>
        </div>

        {joinedRoom && (
          <div className="rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] px-3.5 py-2.5 flex items-center gap-2 text-[11px] text-[#5A6B61]">
            <VolumeX className="w-3.5 h-3.5 text-[#2F6B4F]" />
            Mic &amp; chat stay off. Take your time.
          </div>
        )}
      </div>

      {/* Structured Analogy Cards */}
      <div className="lg:col-span-6 rounded-3xl bg-white border border-[#E6E0D4] p-6 space-y-4 shadow-[0_2px_12px_rgba(17,34,26,0.03)]">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#D99B26]" />
          <h3 className="text-sm font-bold text-[#11221A]">
            Structured Analogy Cards
          </h3>
        </div>
        <p className="text-xs text-[#5A6B61]">
          Quick everyday mental hooks to anchor abstract science terms before an exam.
        </p>

        <div className="space-y-2.5">
          {concepts.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl bg-[#FBF8F1] border border-[#E6E0D4] p-4 space-y-1"
            >
              <p className="text-xs font-bold text-[#2F6B4F]">{c.title}</p>
              <p className="text-xs text-[#11221A] leading-relaxed">
                {c.analogySummary}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
