// localStorage persistence (versioned key). Every access is wrapped in try/catch:
// storage may be unavailable (private mode, blocked site data) and the app must still work.
import { config } from '../config';
import { isLikert } from './scoring';
import type { Screen, Session } from './session';

const SCREENS: readonly Screen[] = ['intro', 'instructions', 'questions', 'report'];

function getStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

const isRecordOf = (v: unknown, check: (x: unknown) => boolean): boolean =>
  typeof v === 'object' &&
  v !== null &&
  !Array.isArray(v) &&
  Object.entries(v).every(([k, x]) => /^\d+$/.test(k) && check(x));

const isNonNegNumber = (x: unknown) => typeof x === 'number' && Number.isFinite(x) && x >= 0;

export function isSession(v: unknown): v is Session {
  if (typeof v !== 'object' || v === null) return false;
  const s = v as Record<string, unknown>;
  return (
    s.schema === 1 &&
    typeof s.instrumentId === 'string' &&
    typeof s.instrumentVersion === 'string' &&
    typeof s.omitFacetO6 === 'boolean' &&
    SCREENS.includes(s.screen as Screen) &&
    typeof s.index === 'number' &&
    Number.isInteger(s.index) &&
    s.index >= 0 &&
    isRecordOf(s.responses, isLikert) &&
    isRecordOf(s.timesMs, isNonNegNumber) &&
    isRecordOf(s.answerCount, isNonNegNumber) &&
    (s.startedAt === null || typeof s.startedAt === 'string') &&
    (s.completedAt === null || typeof s.completedAt === 'string')
  );
}

export function loadSession(instrumentId: string, key = config.storageKey): Session | null {
  try {
    const raw = getStorage()?.getItem(key);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isSession(parsed) || parsed.instrumentId !== instrumentId) return null;
    return parsed;
  } catch {
    return null;
  }
}

/** Returns false when the write failed (storage unavailable or full). */
export function saveSession(s: Session, key = config.storageKey): boolean {
  try {
    const st = getStorage();
    if (!st) return false;
    st.setItem(key, JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}

/** Remove every key written by this app (current and older versions). */
export function clearAllData(prefix = config.storageKey.replace(/\.v\d+$/, '')): boolean {
  try {
    const st = getStorage();
    if (!st) return false;
    const keys: string[] = [];
    for (let i = 0; i < st.length; i++) {
      const k = st.key(i);
      if (k && k.startsWith(prefix)) keys.push(k);
    }
    keys.forEach((k) => st.removeItem(k));
    return true;
  } catch {
    return false;
  }
}

/** True when localStorage accepts a write (probe key is removed immediately). */
export function storageAvailable(): boolean {
  try {
    const st = getStorage();
    if (!st) return false;
    const k = `${config.storageKey}.probe`;
    st.setItem(k, '1');
    st.removeItem(k);
    return true;
  } catch {
    return false;
  }
}
