'use client';

import { useCallback, useEffect, useState } from 'react';
import { supabase, supabaseConfigured } from './supabase';
import { GUEST_KEY, fromRemote, rowsFromStore, withCompletion, type ProgressRow, type Store } from './progress-state';

const EVENT = 'lv-progress';
const empty: Store = Object.create(null) as Store;
let account: string | null | undefined = supabaseConfigured ? undefined : null;
let remote: Store = empty;
let epoch = 0;
let loaded = false;
let busy = false;
let failed = false;

function readGuest(): Store {
  try {
    const data = JSON.parse(localStorage.getItem(GUEST_KEY) || '{}') as Store;
    const rows = Object.entries(data).flatMap(([course, lessons]) =>
      Array.isArray(lessons) ? lessons.filter((lesson): lesson is string => typeof lesson === 'string').map((lesson) => ({ course, lesson })) : []);
    return fromRemote(rows);
  } catch {
    return empty;
  }
}

function announce() {
  window.dispatchEvent(new Event(EVENT));
}

function saveGuest(store: Store) {
  try {
    localStorage.setItem(GUEST_KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

export function setProgressAccount(userId: string | null) {
  if (account === userId) return;
  epoch++;
  account = userId;
  remote = empty;
  loaded = busy = failed = false;
  announce();
  if (userId) void refreshProgress();
}

export async function refreshProgress() {
  if (!account || !supabase || busy) return;
  const current = epoch;
  busy = true;
  announce();
  try {
    const { data, error } = await supabase.from('lv_lesson_progress').select('course, lesson').eq('user_id', account);
    if (current !== epoch) return;
    if (error || !data) throw error;
    remote = fromRemote(data as ProgressRow[]);
    loaded = true;
    failed = false;
  } catch {
    if (current === epoch) failed = true;
  } finally {
    if (current === epoch) {
      busy = false;
      announce();
    }
  }
}

async function setLesson(course: string, lesson: string, complete: boolean) {
  if (account === null) {
    failed = !saveGuest(withCompletion(readGuest(), course, lesson, complete));
    announce();
    return;
  }
  if (!account || !supabase || busy || !loaded) return;
  const current = epoch;
  const tuple = { user_id: account, course, lesson };
  busy = true;
  failed = false;
  announce();
  try {
    const { error } = complete
      ? await supabase.from('lv_lesson_progress').upsert(tuple, { onConflict: 'user_id,course,lesson', ignoreDuplicates: true })
      : await supabase.from('lv_lesson_progress').delete().match(tuple);
    if (current !== epoch) return;
    if (error) throw error;
    remote = withCompletion(remote, course, lesson, complete);
  } catch {
    if (current === epoch) failed = true;
  } finally {
    if (current === epoch) {
      busy = false;
      announce();
    }
  }
}

// Only this explicit action can copy work made while signed out. Account
// snapshots and legacy data with unknown ownership are never uploaded.
export async function importGuestProgress(): Promise<boolean> {
  if (!account || !supabase || busy || !loaded) return false;
  const current = epoch;
  const guest = readGuest();
  const rows = rowsFromStore(guest);
  if (!rows.length) return true;
  busy = true;
  failed = false;
  announce();
  try {
    const { error } = await supabase.from('lv_lesson_progress').upsert(
      rows.map((row) => ({ ...row, user_id: account })),
      { onConflict: 'user_id,course,lesson', ignoreDuplicates: true },
    );
    if (error) throw error;
    const remaining = fromRemote(rowsFromStore(readGuest()).filter(({ course, lesson }) => !guest[course]?.includes(lesson)));
    if (!saveGuest(remaining)) throw Error('Could not update device progress');
    if (current !== epoch) return true;
    remote = fromRemote([...rowsFromStore(remote), ...rows]);
    return true;
  } catch {
    if (current === epoch) failed = true;
    return false;
  } finally {
    if (current === epoch) {
      busy = false;
      announce();
    }
  }
}

function useProgressState() {
  const [snapshot, setSnapshot] = useState({ store: empty, disabled: true, failed: false, guestCount: 0, signedIn: false });
  useEffect(() => {
    const sync = () => {
      const guest = readGuest();
      setSnapshot({
        store: account === null ? guest : remote,
        disabled: account === undefined || (!!account && (busy || !loaded)),
        failed,
        guestCount: rowsFromStore(guest).length,
        signedIn: !!account,
      });
    };
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    sync();
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  return snapshot;
}

export const useGuestProgress = useProgressState;

export function useProgress(course: string) {
  const { store, disabled, failed, signedIn } = useProgressState();
  const done = store[course] || [];
  const set = useCallback((lesson: string, value: boolean) => void setLesson(course, lesson, value), [course]);
  return { done, isDone: (l: string) => done.includes(l), set, disabled, failed, signedIn };
}
