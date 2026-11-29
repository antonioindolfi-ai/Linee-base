import { it } from '../i18n/it';
import type { QualityReport } from '../lib/quality';

export function QualityWarnings({ q }: { q: QualityReport }) {
  const msgs: Array<{ id: string; text: string }> = [];
  if (q.longestRunWarning) msgs.push({ id: 'run', text: it.report.qualityRun(q.longestRun) });
  if (q.fastWarning && q.medianTimeMs !== null) {
    const sec = (q.medianTimeMs / 1000).toLocaleString('it-IT', { maximumFractionDigits: 1 });
    msgs.push({ id: 'fast', text: it.report.qualityFast(sec) });
  }
  if (q.inconsistencyWarning) {
    const list = q.inconsistentPairs.map(([a, b]) => `${a} e ${b}`).join('; ');
    msgs.push({ id: 'pairs', text: it.report.qualityPairs(list) });
  }
  return (
    <section
      className={`quality${msgs.length ? ' quality--warn' : ''}`}
      aria-labelledby="quality-title"
      data-testid="quality"
    >
      <h2 id="quality-title">{it.report.qualityTitle}</h2>
      {msgs.length ? (
        <>
          <ul>
            {msgs.map((m) => (
              <li key={m.id} data-warning={m.id}>
                {m.text}
              </li>
            ))}
          </ul>
          <p className="muted">{it.report.qualityIntro}</p>
        </>
      ) : (
        <p>{it.report.qualityNone}</p>
      )}
    </section>
  );
}
