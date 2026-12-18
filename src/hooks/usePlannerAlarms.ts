"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ScheduleBlock } from "@/types/planner";
import { timeToMinutes } from "@/lib/plannerEngine";

export interface ActiveAlarm {
  block: ScheduleBlock;
  triggeredAt: Date;
}

export function usePlannerAlarms(blocks: ScheduleBlock[], muted: boolean) {
  const [activeAlarm, setActiveAlarm] = useState<ActiveAlarm | null>(null);
  const fired = useRef(new Set<string>());

  const playChime = useCallback(() => {
    if (muted || typeof window === "undefined") return;
    const AudioContextClass = window.AudioContext ||
      (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    [523.25, 659.25, 783.99].forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.frequency.value = frequency;
      oscillator.type = "sine";
      gain.gain.setValueAtTime(0.0001, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.12, context.currentTime + 0.03 + index * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.45 + index * 0.08);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(context.currentTime + index * 0.08);
      oscillator.stop(context.currentTime + 0.55 + index * 0.08);
    });
  }, [muted]);

  const trigger = useCallback((block: ScheduleBlock) => {
    setActiveAlarm({ block, triggeredAt: new Date() });
    playChime();
    if (typeof Notification !== "undefined" && Notification.permission === "granted") {
      new Notification(block.title, { body: "Your planned block is ready. Take it gently!", icon: "/favicon.ico" });
    }
  }, [playChime]);

  useEffect(() => {
    const check = () => {
      const now = new Date();
      const minutes = now.getHours() * 60 + now.getMinutes();
      const dayKey = now.toISOString().slice(0, 10);
      blocks.forEach((block) => {
        if (!block.alarmEnabled) return;
        const lead = block.leadMinutes ?? 0;
        const key = `${dayKey}-${block.id}-${timeToMinutes(block.start) - lead}`;
        if (minutes >= timeToMinutes(block.start) - lead && minutes <= timeToMinutes(block.start) - lead + 1 && !fired.current.has(key)) {
          fired.current.add(key);
          trigger(block);
        }
      });
    };
    check();
    const timer = window.setInterval(check, 15_000);
    return () => window.clearInterval(timer);
  }, [blocks, trigger]);

  const testAlarm = useCallback(() => {
    const block = blocks[0] ?? { id: "test", title: "Test reminder", start: "00:00", end: "00:15", category: "Custom" };
    trigger(block);
  }, [blocks, trigger]);

  const enableReminders = useCallback(async () => {
    if (typeof Notification === "undefined") return;
    await Notification.requestPermission();
  }, []);

  const dismiss = useCallback(() => setActiveAlarm(null), []);
  const snooze = useCallback(() => {
    const block = activeAlarm?.block;
    setActiveAlarm(null);
    if (block) window.setTimeout(() => trigger(block), 5 * 60 * 1000);
  }, [activeAlarm, trigger]);

  return { activeAlarm, dismiss, snooze, testAlarm, enableReminders, playChime };
}

