import { useCallback, useEffect, useRef, useState } from 'react';
import { LikertScale } from '../components/LikertScale';
import { ProgressIndicator } from '../components/ProgressIndicator';
import { itemText } from '../content/display';
import { it } from '../i18n/it';
import type { InstrumentItem, Likert } from '../lib/types';

interface Props {
  item: InstrumentItem;
  position: number; // 1-based
  total: number;
  value: Likert | undefined;
  autoAdvanceMs: number;
  storageOk: boolean;
  onAnswer: (n: number, v: Likert, ms: number) => void;
  onNext: () => void;
  onBack: () => void;
}

export function QuestionnaireScreen(p: Props) {
  const { item, onAnswer, onNext, autoAdvanceMs } = p;
  const shownAt = useRef(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const [pending, setPending] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  // The parent remounts this screen for every item (key = item number), so state starts fresh.
  // On mount: start the clock and move focus to the statement so it is announced.
  useEffect(() => {
    shownAt.current = performance.now();
    heading.current?.focus();
    return () => window.clearTimeout(timer.current);
  }, []);

  const select = useCallback(
    (v: Likert) => {
      if (pending) return;
      onAnswer(item.n, v, performance.now() - shownAt.current);
      setPending(true);
      timer.current = window.setTimeout(onNext, autoAdvanceMs);
    },
    [pending, onAnswer, onNext, item.n, autoAdvanceMs],
  );

  // Keys 1–5 answer from anywhere on the screen.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      const v = Number(e.key);
      if (v >= 1 && v <= 5 && Number.isInteger(v)) {
        e.preventDefault();
        select(v as Likert);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [select]);

  return (
    <section className="screen screen--question" aria-labelledby="item-text">
      <ProgressIndicator current={p.position} total={p.total} />
      {!p.storageOk && (
        <p className="notice" role="status">
          {it.questions.storageWarning}
        </p>
      )}
      <h1 id="item-text" className="item-text" ref={heading} tabIndex={-1}>
        <span className="visually-hidden">{it.questions.progressLabel(p.position, p.total)}: </span>
        {itemText(item)}
      </h1>
      <LikertScale value={p.value} onSelect={select} disabled={pending} />
      <div className="nav">
        <button type="button" className="btn" onClick={p.onBack} disabled={pending}>
          ← {it.questions.back}
        </button>
        <span className="muted kbd-hint" aria-hidden="true">
          {it.questions.keyboardHint}
        </span>
        <button
          type="button"
          className="btn"
          onClick={onNext}
          disabled={pending || p.value === undefined}
        >
          {it.questions.next} →
        </button>
      </div>
    </section>
  );
}
