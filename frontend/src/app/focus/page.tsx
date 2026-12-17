"use client";

import React, { useEffect, useState } from "react";
import { CalmCoStudy } from "@/components/CalmCoStudy";
import { fetchConcepts, mapApiConceptToNode } from "@/lib/api";
import { ConceptNode } from "@/types/udl";

const DEFAULT_STUDENT_ID = "aarav-1";

export default function FocusRoutePage() {
  const [concepts, setConcepts] = useState<ConceptNode[]>([]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetchConcepts(DEFAULT_STUDENT_ID);
        if (!cancelled && Array.isArray(res)) {
          setConcepts(res.map((c, idx) => mapApiConceptToNode(c, idx)));
        }
      } catch {
        // Fallback when backend is offline or loading
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="min-h-screen bg-[#101D16]">
      <CalmCoStudy
        studentId={DEFAULT_STUDENT_ID}
        peers={[]}
        concepts={concepts}
        selectedConcept={concepts[0] ?? null}
        initialMinutes={45}
        isStandaloneRoute={true}
      />
    </main>
  );
}
