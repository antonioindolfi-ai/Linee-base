import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ipipNeo120 } from '../data/instrument';
import {
  type Session,
  answer,
  back,
  isComplete,
  newSession,
  next,
  sessionItems,
  setOmitO6,
} from './session';
import { clearAllData, loadSession, saveSession } from './storage';
import { config } from '../config';

const items = ipipNeo120.items;
const fresh = (omit = false): Session => ({
  ...newSession('ipip-neo-120-it', '1.0.0', omit),
  screen: 'questions',
});

describe('session transitions', () => {
  it('cannot advance without an answer; advances after one', () => {
    let s = fresh();
    expect(next(items, s)).toBe(s);
    s = answer(s, 1, 4, 3210.6);
    expect(s.timesMs[1]).toBe(3211);
    expect(s.startedAt).not.toBeNull();
    s = next(items, s);
    expect(s.index).toBe(1);
    s = back(s);
    expect(s.index).toBe(0);
    s = answer(s, 1, 2, 1000);
    expect(s.responses[1]).toBe(2);
    expect(s.answerCount[1]).toBe(2);
  });

  it('completes after the last item and goes to the report', () => {
    let s = fresh();
    for (let i = 0; i < 120; i++) {
      s = answer(s, items[i]!.n, 3, 2500);
      s = next(items, s);
    }
    expect(isComplete(items, s)).toBe(true);
    expect(s.screen).toBe('report');
    expect(s.completedAt).not.toBeNull();
  });

  it('omitting O6 administers 116 items', () => {
    const s = fresh(true);
    const list = sessionItems(items, s);
    expect(list).toHaveLength(116);
    expect(list.some((i) => [28, 58, 88, 118].includes(i.n))).toBe(false);
    expect(setOmitO6(items, { ...s, index: 119 }, true).index).toBe(115);
  });

  it('back from the first item returns to instructions', () => {
    expect(back(fresh()).screen).toBe('instructions');
  });
});

describe('storage', () => {
  beforeEach(() => localStorage.clear());

  it('round-trips a session under the versioned key', () => {
    const s = answer(fresh(), 1, 5, 100);
    expect(saveSession(s)).toBe(true);
    expect(localStorage.getItem(config.storageKey)).not.toBeNull();
    expect(loadSession('ipip-neo-120-it')).toEqual(s);
    expect(loadSession('other-instrument')).toBeNull();
  });

  it('rejects corrupted data', () => {
    localStorage.setItem(config.storageKey, '{not json');
    expect(loadSession('ipip-neo-120-it')).toBeNull();
    localStorage.setItem(config.storageKey, JSON.stringify({ ...fresh(), responses: { 1: 9 } }));
    expect(loadSession('ipip-neo-120-it')).toBeNull();
  });

  it('survives a throwing storage', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceeded');
    });
    expect(saveSession(fresh())).toBe(false);
    spy.mockRestore();
    const spy2 = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    expect(loadSession('ipip-neo-120-it')).toBeNull();
    spy2.mockRestore();
  });

  it('clearAllData removes current and older versions, nothing else', () => {
    localStorage.setItem(config.storageKey, '{}');
    localStorage.setItem('big5.ipip-neo-120.v0', '{}');
    localStorage.setItem('unrelated', 'x');
    expect(clearAllData()).toBe(true);
    expect(localStorage.length).toBe(1);
    expect(localStorage.getItem('unrelated')).toBe('x');
  });
});
