"use client";

import React, { useState, useSyncExternalStore } from "react";
import { ExternalLink, PlayCircle, PlusCircle, Trash2, Video } from "lucide-react";
import type { DirectVideoEntry } from "@/data/science1-data";

interface TopicVideoPlayerProps {
  videos: DirectVideoEntry[];
  topicTitle: string;
  topicId: string;
}

const CUSTOM_VIDEOS_STORAGE_KEY = "ssc_science1_custom_videos_v1";

function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const url = new URL(trimmed);
    if (url.hostname.includes("youtu.be")) {
      const id = url.pathname.replace("/", "").slice(0, 11);
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    const vParam = url.searchParams.get("v");
    if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) {
      return vParam;
    }
    const embedMatch = url.pathname.match(/\/embed\/([a-zA-Z0-9_-]{11})/);
    if (embedMatch) return embedMatch[1];
  } catch {
    return null;
  }
  return null;
}

let cachedRawCustomVideos: string | null = null;
let cachedParsedCustomVideos: Record<string, string> = {};

function getCustomVideosSnapshot(): Record<string, string> {
  if (typeof window === "undefined") return cachedParsedCustomVideos;
  try {
    const raw = window.localStorage.getItem(CUSTOM_VIDEOS_STORAGE_KEY);
    if (raw === cachedRawCustomVideos) return cachedParsedCustomVideos;
    cachedRawCustomVideos = raw;
    cachedParsedCustomVideos = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    return cachedParsedCustomVideos;
  } catch {
    return cachedParsedCustomVideos;
  }
}

const EMPTY_SERVER_MAP: Record<string, string> = {};
function getServerSnapshot(): Record<string, string> {
  return EMPTY_SERVER_MAP;
}

function subscribeCustomVideos(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener("ssc-custom-video-change", handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener("ssc-custom-video-change", handler);
  };
}

function saveCustomVideoId(slotKey: string, videoId: string | null) {
  if (typeof window === "undefined") return;
  const current = { ...getCustomVideosSnapshot() };
  if (videoId) {
    current[slotKey] = videoId;
  } else {
    delete current[slotKey];
  }
  window.localStorage.setItem(CUSTOM_VIDEOS_STORAGE_KEY, JSON.stringify(current));
  window.dispatchEvent(new Event("ssc-custom-video-change"));
}

export function TopicVideoPlayer({
  videos,
  topicTitle,
  topicId,
}: TopicVideoPlayerProps) {
  const customVideos = useSyncExternalStore(
    subscribeCustomVideos,
    getCustomVideosSnapshot,
    getServerSnapshot
  );
  const [urlInputs, setUrlInputs] = useState<Record<string, string>>({});
  const [inputErrors, setInputErrors] = useState<Record<string, string>>({});

  const handleSaveCustomUrl = (slotId: string) => {
    const raw = urlInputs[slotId] ?? "";
    const parsedId = extractYouTubeId(raw);
    if (!parsedId) {
      setInputErrors((prev) => ({
        ...prev,
        [slotId]: "Enter a valid direct YouTube link (e.g. https://www.youtube.com/watch?v=...) or 11-character video ID.",
      }));
      return;
    }
    setInputErrors((prev) => ({ ...prev, [slotId]: "" }));
    saveCustomVideoId(`${topicId}:${slotId}`, parsedId);
    setUrlInputs((prev) => ({ ...prev, [slotId]: "" }));
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#DCEEFB] bg-[#DCEEFB]/35 px-5 py-4">
        <p className="text-[14px] font-bold text-[#111827] flex items-center gap-2">
          <Video className="w-4 h-4 text-[#2C6B9E]" aria-hidden="true" />
          Direct In-Page Lectures for {topicTitle}
        </p>
        <p className="text-[13px] text-[#4B5563] mt-1 leading-[1.6]">
          Watch verified Maharashtra State Board (Std 10) explanations right here—no distracting search feeds.
        </p>
      </div>

      <div className="space-y-6">
        {videos.map((vid) => {
          const slotKey = `${topicId}:${vid.id}`;
          const customId = customVideos[slotKey] ?? null;
          const activeVideoId = vid.videoId ?? customId;
          const activeWatchUrl =
            vid.videoUrl ??
            (activeVideoId ? `https://www.youtube.com/watch?v=${activeVideoId}` : null);

          if (activeVideoId && activeWatchUrl) {
            return (
              <div
                key={vid.id}
                data-demo="youtube-embed"
                className="rounded-3xl border border-[#E5E7EB] bg-white overflow-hidden shadow-[0_4px_16px_rgba(0,0,0,0.03)]"
              >
                <div className="aspect-video w-full bg-[#111827]">
                  <iframe
                    src={`https://www.youtube.com/embed/${activeVideoId}`}
                    title={vid.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    loading="lazy"
                  />
                </div>
                <div className="p-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h4 className="text-[15px] font-bold text-[#111827]">{vid.title}</h4>
                    <p className="text-[13px] text-[#6B7280] mt-0.5">
                      {vid.channel} • {vid.duration}
                      {customId && !vid.videoId && (
                        <span className="ml-2 inline-block px-2 py-0.5 rounded-full bg-[#FFF8F2] border border-[#FF8C69]/40 text-[#C2410C] text-[11px] font-semibold">
                          Saved Custom URL
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {customId && !vid.videoId && (
                      <button
                        type="button"
                        onClick={() => saveCustomVideoId(slotKey, null)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#FCA5A5] text-[#B91C1C] text-[12px] font-bold hover:bg-[#FEF2F2] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C69]"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Remove
                      </button>
                    )}
                    <a
                      href={activeWatchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111827] text-white text-[13px] font-bold hover:bg-[#374151] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C69]"
                    >
                      Watch on YouTube
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            );
          }

          // Placeholder slot when videoId is null (never falls back to search URL)
          return (
            <div
              key={vid.id}
              className="rounded-3xl border border-dashed border-[#D1D5DB] bg-[#FFF8F2]/80 p-6"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#FFE5CC] text-[#C2410C] flex items-center justify-center shrink-0">
                  <PlayCircle className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="flex-1">
                  <p className="text-[12px] font-extrabold uppercase tracking-wider text-[#9A3412]">
                    Curated lecture coming soon — add direct YouTube URL
                  </p>
                  <h4 className="text-[15px] font-bold text-[#111827] mt-1">
                    {vid.title}
                  </h4>
                  <p className="text-[13px] text-[#6B7280] mt-0.5">
                    {vid.channel} • {vid.duration}
                  </p>

                  <div className="mt-4 flex flex-col sm:flex-row gap-2">
                    <input
                      type="url"
                      value={urlInputs[vid.id] ?? ""}
                      onChange={(e) => {
                        setUrlInputs((prev) => ({ ...prev, [vid.id]: e.target.value }));
                        if (inputErrors[vid.id]) {
                          setInputErrors((prev) => ({ ...prev, [vid.id]: "" }));
                        }
                      }}
                      placeholder="Paste direct https://www.youtube.com/watch?v=... URL"
                      aria-label={`Direct YouTube URL for ${vid.title}`}
                      className="flex-1 px-4 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-[13px] text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#FF8C69]"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveCustomUrl(vid.id)}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#111827] text-white text-[13px] font-bold hover:bg-[#374151] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C69]"
                    >
                      <PlusCircle className="w-4 h-4" aria-hidden="true" />
                      Embed Lecture
                    </button>
                  </div>
                  {inputErrors[vid.id] && (
                    <p className="text-[12px] font-semibold text-[#B91C1C] mt-2">
                      {inputErrors[vid.id]}
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
