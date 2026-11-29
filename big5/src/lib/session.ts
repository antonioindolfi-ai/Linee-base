// Session state and pure transitions for the administration flow.
import { activeItems, isLikert } from './scoring';
import type { ItemDef, Likert } from './types';

export type Screen = 'intro' | 'instructions' | 'questions' | 'report';

export interface Session {
  schema: 1;
  instrumentId: string;
  instrumentVersion: string;
  omitFacetO6: boolean;
  screen: Screen;
  /** Index into the active (administered) item list. */
  index: number;
  responses: Record<number, Likert>;
  /** Response time of the latest answer to each item, in ms. */
  timesMs: Record<number, number>;
  /** How many times each item was answered (re-answers after going back count). */
  answerCount: Record<number, number>;
  startedAt: string | null;
  completedAt: string | null;
}

export const O6_KEY = 'O6';

export function newSession(
  instrumentId: string,
  instrumentVersion: string,
  omitFacetO6: boolean,
): Session {
  return {
    schema: 1,
    instrumentId,
    instrumentVersion,
    omitFacetO6,
    screen: 'intro',
    index: 0,
    responses: {},
    timesMs: {},
    answerCount: {},
    startedAt: null,
    completedAt: null,
  };
}

export const excludedFacets = (s: Pick<Session, 'omitFacetO6'>): string[] =>
  s.omitFacetO6 ? [O6_KEY] : [];

export function sessionItems<I extends ItemDef>(
  items: readonly I[],
  s: Pick<Session, 'omitFacetO6'>,
): I[] {
  return activeItems(items, excludedFacets(s));
}

export function isComplete(items: readonly ItemDef[], s: Session): boolean {
  return sessionItems(items, s).every((it) => isLikert(s.responses[it.n]));
}

/** True for a session the user has not started (nothing worth saving). */
export function isPristine(s: Session): boolean {
  return s.screen === 'intro' && Object.keys(s.responses).length === 0;
}

export function answer(
  s: Session,
  n: number,
  r: Likert,
  ms: number,
  now: Date = new Date(),
): Session {
  return {
    ...s,
    responses: { ...s.responses, [n]: r },
    timesMs: { ...s.timesMs, [n]: Math.max(0, Math.round(ms)) },
    answerCount: { ...s.answerCount, [n]: (s.answerCount[n] ?? 0) + 1 },
    startedAt: s.startedAt ?? now.toISOString(),
  };
}

/** Move forward; only allowed when the current item is answered. Completes on the last item. */
export function next(items: readonly ItemDef[], s: Session, now: Date = new Date()): Session {
  const list = sessionItems(items, s);
  const cur = list[s.index];
  if (!cur || !isLikert(s.responses[cur.n])) return s;
  if (s.index < list.length - 1) return { ...s, index: s.index + 1 };
  if (isComplete(items, s)) {
    return { ...s, screen: 'report', completedAt: s.completedAt ?? now.toISOString() };
  }
  // Defensive: jump to the first unanswered item.
  const first = list.findIndex((it) => !isLikert(s.responses[it.n]));
  return { ...s, index: Math.max(0, first) };
}

export function back(s: Session): Session {
  if (s.screen === 'questions' && s.index > 0) return { ...s, index: s.index - 1 };
  if (s.screen === 'questions' && s.index === 0) return { ...s, screen: 'instructions' };
  if (s.screen === 'instructions') return { ...s, screen: 'intro' };
  return s;
}

export function goTo(s: Session, screen: Screen): Session {
  return { ...s, screen };
}

/** Change the O6 option (intro only). Answers to O6 items are kept but ignored while omitted. */
export function setOmitO6(items: readonly ItemDef[], s: Session, omit: boolean): Session {
  const updated = { ...s, omitFacetO6: omit };
  const list = sessionItems(items, updated);
  return { ...updated, index: Math.min(s.index, list.length - 1) };
}
