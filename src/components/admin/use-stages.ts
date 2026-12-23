"use client";

import { useMemo } from "react";
import { PROJECT_ON_HOLD, STAGE_TONES, type Tone } from "@/constants/index";
import { useGetStagesQuery } from "@/redux/services/workspaceApi";

export function useStages() {
  const { data, isLoading, error } = useGetStagesQuery();

  return useMemo(() => {
    const stages = data ?? [];
    const byKey = new Map(stages.map((stage, index) => [stage.key, { stage, index }]));
    const options = [...stages.map((stage) => ({ value: stage.key, label: stage.name })), { value: PROJECT_ON_HOLD.value, label: PROJECT_ON_HOLD.label }];

    const labelOf = (key: string, fallback?: string) => {
      if (key === PROJECT_ON_HOLD.value) return PROJECT_ON_HOLD.label;
      return byKey.get(key)?.stage.name ?? fallback ?? key;
    };

    const toneOf = (key: string): Tone => {
      if (key === PROJECT_ON_HOLD.value) return STAGE_TONES.ON_HOLD;
      const entry = byKey.get(key);
      if (!entry) return STAGE_TONES.FIRST;
      if (entry.stage.isFinal) return STAGE_TONES.FINAL;
      return entry.index === 0 ? STAGE_TONES.FIRST : STAGE_TONES.DEFAULT;
    };

    const isFinished = (key: string) => byKey.get(key)?.stage.isFinal ?? false;

    return { stages, options, labelOf, toneOf, isFinished, isLoading, error };
  }, [data, isLoading, error]);
}
