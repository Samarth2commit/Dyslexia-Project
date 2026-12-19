"use client";

import React, { createContext, useContext, useEffect } from "react";
import { useCompanion } from "@/hooks/useCompanion";
import { FloatingCompanionWidget } from "@/components/companion/FloatingCompanionWidget";
import { StudyCompanionDrawer } from "@/components/companion/StudyCompanionDrawer";
import type { MascotMood } from "@/types/companion";

interface CompanionContextValue {
  openWithPrompt: (promptText?: string, overrideMood?: MascotMood) => void;
  setMood: (mood: MascotMood) => void;
  setTopicOverride: (override: { topicId?: string; topicTitle?: string }) => void;
}

const CompanionReactContext = createContext<CompanionContextValue | null>(null);

export function useSparkyCompanion() {
  return useContext(CompanionReactContext);
}

export function CompanionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const companion = useCompanion();

  useEffect(() => {
    const handleOpen = (e: Event) => {
      const detail = (e as CustomEvent<{ prompt?: string; autoSend?: boolean }>).detail;
      if (detail?.autoSend && detail.prompt) {
        companion.openWithPrompt(detail.prompt, "thinking");
      } else {
        companion.setIsOpen(true);
      }
    };
    const handleClose = () => {
      companion.setIsOpen(false);
    };
    const handleAsk = (e: Event) => {
      const detail = (e as CustomEvent<{ prompt?: string }>).detail;
      const q = detail?.prompt?.trim();
      if (q) {
        companion.openWithPrompt(q, "thinking");
      }
    };
    window.addEventListener("demo:open-sparky", handleOpen);
    window.addEventListener("demo:close-sparky", handleClose);
    window.addEventListener("demo:sparky-ask", handleAsk);
    return () => {
      window.removeEventListener("demo:open-sparky", handleOpen);
      window.removeEventListener("demo:close-sparky", handleClose);
      window.removeEventListener("demo:sparky-ask", handleAsk);
    };
  }, [companion]);

  return (
    <CompanionReactContext.Provider
      value={{
        openWithPrompt: companion.openWithPrompt,
        setMood: companion.setMood,
        setTopicOverride: companion.setTopicOverride,
      }}
    >
      {children}

      <FloatingCompanionWidget
        mood={companion.mood}
        context={companion.context}
        isOpen={companion.isOpen}
        onOpen={() => companion.setIsOpen(true)}
      />

      <StudyCompanionDrawer
        isOpen={companion.isOpen}
        onClose={() => companion.setIsOpen(false)}
        mood={companion.mood}
        onMoodChange={companion.setMood}
        context={companion.context}
        scope={companion.scope}
        onScopeChange={companion.setScope}
        mode={companion.mode}
        onModeChange={companion.setMode}
        messages={companion.messages}
        isLoading={companion.isLoading}
        isListeningVoice={companion.isListeningVoice}
        speakingMessageId={companion.speakingMessageId}
        onAsk={companion.askQuestion}
        onFeedback={companion.sendFeedback}
        onSpeak={companion.speakMessage}
        onToggleVoice={companion.toggleVoiceInput}
        onClearChat={companion.clearChat}
      />
    </CompanionReactContext.Provider>
  );
}
