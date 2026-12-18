"use client";

import React, { createContext, useContext } from "react";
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
