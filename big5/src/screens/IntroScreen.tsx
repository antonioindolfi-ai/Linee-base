import { useEffect, useRef } from 'react';
import { Disclaimer } from '../components/Disclaimer';
import { ImportButton } from '../components/ImportButton';
import type { Session } from '../lib/session';
import type { Instrument, InstrumentItem } from '../lib/types';
import { it } from '../i18n/it';

interface Props {
  omitO6: boolean;
  onToggleO6: (v: boolean) => void;
  canChangeO6: boolean;
  progress: { done: number; total: number } | null;
  completed: boolean;
  onStart: () => void;
  onResume: () => void;
  onRestart: () => void;
  onViewReport: () => void;
  instrument: Instrument<InstrumentItem>;
  onImport: (s: Session) => void;
  notice?: string | null;
}

export function IntroScreen(p: Props) {
  const h1 = useRef<HTMLHeadingElement>(null);
  useEffect(() => h1.current?.focus(), []);
  const inProgress = p.progress !== null && p.progress.done > 0 && !p.completed;

  return (
    <section className="screen" aria-labelledby="intro-title">
      <h1 id="intro-title" ref={h1} tabIndex={-1}>
        {it.appTitle}
      </h1>
      <p className="lead">{it.appSubtitle}</p>
      <div role="status" className={p.notice ? 'notice' : undefined}>
        {p.notice}
      </div>
      <Disclaimer />
      <h2>{it.intro.whatTitle}</h2>
      <p>{it.intro.what}</p>
      <h2>{it.intro.durationTitle}</h2>
      <p>{it.intro.duration}</p>
      <h2>{it.intro.privacyTitle}</h2>
      <p>{it.intro.privacy}</p>

      <div className="option">
        <input
          id="omit-o6"
          type="checkbox"
          checked={p.omitO6}
          disabled={!p.canChangeO6}
          onChange={(e) => p.onToggleO6(e.target.checked)}
          aria-describedby="omit-o6-help"
        />
        <label htmlFor="omit-o6">{it.intro.omitO6Label}</label>
        <p id="omit-o6-help" className="option__help">
          {it.intro.omitO6Help}
        </p>
      </div>

      <div className="actions">
        {p.completed ? (
          <>
            <button type="button" className="btn btn--primary" onClick={p.onViewReport}>
              {it.intro.viewReport}
            </button>
            <button type="button" className="btn" onClick={p.onRestart}>
              {it.intro.restart}
            </button>
          </>
        ) : inProgress ? (
          <>
            <button type="button" className="btn btn--primary" onClick={p.onResume}>
              {it.intro.resume(p.progress!.done, p.progress!.total)}
            </button>
            <button type="button" className="btn" onClick={p.onRestart}>
              {it.intro.restart}
            </button>
          </>
        ) : (
          <button type="button" className="btn btn--primary" onClick={p.onStart}>
            {it.intro.start}
          </button>
        )}
      </div>
      <div className="actions actions--secondary">
        <ImportButton instrument={p.instrument} onImport={p.onImport} label={it.intro.importJson} />
      </div>
      <p className="source-note">{it.intro.sourceNote}</p>
    </section>
  );
}
