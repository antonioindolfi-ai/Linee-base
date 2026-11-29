import { useEffect, useRef } from 'react';
import { it } from '../i18n/it';

export function InstructionsScreen({
  onBegin,
  onBack,
}: {
  onBegin: () => void;
  onBack: () => void;
}) {
  const h1 = useRef<HTMLHeadingElement>(null);
  useEffect(() => h1.current?.focus(), []);
  return (
    <section className="screen" aria-labelledby="instr-title">
      <h1 id="instr-title" ref={h1} tabIndex={-1}>
        {it.instructions.title}
      </h1>
      <p className="instructions">{it.instructions.text}</p>
      <h2 className="visually-hidden">Scala di risposta</h2>
      <ol className="scale-preview">
        {it.scale.map((l, i) => (
          <li key={l}>
            <span className="likert__num" aria-hidden="true">
              {i + 1}
            </span>{' '}
            {l}
          </li>
        ))}
      </ol>
      <p className="muted">{it.instructions.howTo}</p>
      <div className="actions">
        <button type="button" className="btn btn--primary" onClick={onBegin}>
          {it.instructions.begin}
        </button>
        <button type="button" className="btn" onClick={onBack}>
          {it.instructions.back}
        </button>
      </div>
    </section>
  );
}
