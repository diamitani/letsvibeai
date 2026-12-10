export type Store = Record<string, string[]>;
export type ProgressRow = { course: string; lesson: string };
export const GUEST_KEY = 'lv_progress_v3_guest';
export const rowsFromStore = (store: Store): ProgressRow[] =>
  Object.entries(store).flatMap(([course, lessons]) => lessons.map((lesson) => ({ course, lesson })));

export function withCompletion(store: Store, course: string, lesson: string, complete: boolean): Store {
  const lessons = new Set(store[course] || []);
  if (complete) lessons.add(lesson);
  else lessons.delete(lesson);
  return { ...store, [course]: Array.from(lessons) };
}

export function fromRemote(rows: ProgressRow[]): Store {
  return rows.reduce((store, { course, lesson }) => withCompletion(store, course, lesson, true), Object.create(null) as Store);
}
