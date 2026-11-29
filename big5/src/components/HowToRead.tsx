import { it, references } from '../i18n/it';

export function HowToRead({ withNorms }: { withNorms: boolean }) {
  const h = it.report.how;
  return (
    <section className="how" aria-labelledby="how-title">
      <h2 id="how-title">{it.report.howTitle}</h2>
      <h3>{h.modelTitle}</h3>
      <p>{h.model}</p>
      <h3>{h.selfTitle}</h3>
      <p>{h.self}</p>
      <h3>{h.errorTitle}</h3>
      <p>{h.error}</p>
      <h3>{h.bandsTitle}</h3>
      <p>{withNorms ? h.bandsNorms : h.bandsPomp}</p>
      <h3>{h.sourceTitle}</h3>
      <p>{h.source}</p>
      <h3>{it.report.sourcesTitle}</h3>
      <ul className="refs">
        {references.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
    </section>
  );
}
