'use client';

import { useCallback, useEffect, useState } from 'react';

// Learner lab state: agent setup choices and bounded lab-exercise work.
// Stored per learner (keyed by the signed-in user id, or an anonymous
// browser key when signed out). Nothing here leaves the browser: no API
// keys, no shell, no external calls. Cloud sync is a later milestone and
// will reuse the Supabase learner record.

export interface LabState {
  agentName: string;
  model: string;
  keyChecklist: boolean[]; // confirmations only; the lab never sees a key
  tools: string[];
  missionDone: Record<string, boolean>;
  missionWork: Record<string, string>; // learner's own writing per step
}

export const EMPTY_LAB: LabState = {
  agentName: '',
  model: '',
  keyChecklist: [false, false, false],
  tools: [],
  missionDone: {},
  missionWork: {},
};

const key = (uid: string | null) => `lv_lab_v1_${uid || 'anon'}`;

function read(uid: string | null): LabState {
  try {
    const raw = localStorage.getItem(key(uid));
    if (!raw) return EMPTY_LAB;
    return { ...EMPTY_LAB, ...(JSON.parse(raw) as Partial<LabState>) };
  } catch {
    return EMPTY_LAB;
  }
}

function write(uid: string | null, s: LabState) {
  try {
    localStorage.setItem(key(uid), JSON.stringify(s));
  } catch {
    /* private mode */
  }
  window.dispatchEvent(new Event('lv-lab'));
}

export function useLabState(uid: string | null) {
  const [state, setState] = useState<LabState>(EMPTY_LAB);
  useEffect(() => {
    const sync = () => setState(read(uid));
    sync();
    window.addEventListener('lv-lab', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('lv-lab', sync);
      window.removeEventListener('storage', sync);
    };
  }, [uid]);

  const update = useCallback(
    (patch: Partial<LabState> | ((prev: LabState) => Partial<LabState>)) => {
      const prev = read(uid);
      const p = typeof patch === 'function' ? patch(prev) : patch;
      write(uid, { ...prev, ...p });
    },
    [uid],
  );

  const setupSteps = [
    Boolean(state.agentName.trim()),
    Boolean(state.model),
    state.keyChecklist.every(Boolean),
    state.tools.length > 0,
  ];
  const setupDone = setupSteps.filter(Boolean).length;

  return { state, update, setupSteps, setupDone };
}
