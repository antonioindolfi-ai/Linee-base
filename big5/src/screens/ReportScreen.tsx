import { useEffect, useMemo, useRef, useState } from 'react';
import { Disclaimer } from '../components/Disclaimer';
import { HowToRead } from '../components/HowToRead';
import { QualityWarnings } from '../components/QualityWarnings';
import { ReportActions } from '../components/ReportActions';
import { ScaleRow } from '../components/ScaleRow';
import { it } from '../i18n/it';
import type { NormSet, Respondent } from '../lib/norms';
import { buildReport } from '../lib/report';
import type { Session } from '../lib/session';
import type { Instrument, InstrumentItem } from '../lib/types';

interface Props {
  instrument: Instrument<InstrumentItem>;
  session: Session;
  normSets: readonly NormSet[];
  onRestart: () => void;
  onErase: () => void;
  onImport: (s: Session) => void;
}

const formatDate = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' })
    : '';

export function ReportScreen({
  instrument,
  session,
  normSets,
  onRestart,
  onErase,
  onImport,
}: Props) {
  const [respondent, setRespondent] = useState<Respondent>({});
  const model = useMemo(
    () => buildReport(instrument, session, normSets, respondent),
    [instrument, session, normSets, respondent],
  );
  const h1 = useRef<HTMLHeadingElement>(null);
  useEffect(() => h1.current?.focus(), []);

  const set = normSets.find((s) => s.instrumentId === instrument.id);
  const needsRespondent = !!set?.groups.some(
    (g) => g.sex !== undefined || g.ageMin !== undefined || g.ageMax !== undefined,
  );

  return (
    <article className="report" aria-labelledby="report-title">
      <header className="report__header">
        <h1 id="report-title" ref={h1} tabIndex={-1}>
          {it.report.title}
        </h1>
        <p className="muted">
          {it.appTitle} · IPIP-NEO-120 · {it.report.completedOn(formatDate(session.completedAt))}
        </p>
        <Disclaimer compact />
      </header>

      {set && needsRespondent && (
        <section className="norms-panel no-print" aria-labelledby="norms-title">
          <h2 id="norms-title">{it.report.normsTitle}</h2>
          <div className="norms-panel__fields">
            <label>
              {it.report.normsSex}
              <select
                value={respondent.sex ?? ''}
                onChange={(e) => {
                  const v = e.target.value;
                  setRespondent(({ sex: _ignored, ...r }) =>
                    v === 'F' || v === 'M' ? { ...r, sex: v } : r,
                  );
                }}
              >
                <option value="">{it.report.normsNone}</option>
                <option value="F">F</option>
                <option value="M">M</option>
              </select>
            </label>
            <label>
              {it.report.normsAge}
              <input
                type="number"
                inputMode="numeric"
                min={10}
                max={110}
                value={respondent.age ?? ''}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  setRespondent(({ age: _ignored, ...r }) =>
                    e.target.value && Number.isFinite(n) ? { ...r, age: n } : r,
                  );
                }}
              />
            </label>
          </div>
          {!model.norms && <p className="muted">{it.report.normsFallback}</p>}
        </section>
      )}

      <p className="metric-note">
        {model.norms
          ? it.report.metricNoteNorms(
              model.norms.set.source,
              model.norms.set.sample,
              model.norms.set.N,
              model.norms.set.year,
            )
          : it.report.metricNotePomp}
      </p>

      <section aria-labelledby="summary-title" className="summary">
        <h2 id="summary-title">{it.report.summaryTitle}</h2>
        <ul className="summary__list">
          {model.domains.map((d) => (
            <li key={d.key} className="summary__item" data-domain={d.key}>
              <ScaleRow v={d} headingLevel={3} />
              <p className="summary__def">{d.definition}</p>
              {d.nonStandard && <p className="nonstandard">{it.report.nonStandard}</p>}
            </li>
          ))}
        </ul>
      </section>

      <QualityWarnings q={model.quality} />

      <section aria-labelledby="detail-title" className="detail">
        <h2 id="detail-title" className="detail__title">
          {it.report.detailTitle}
        </h2>
        {model.domains.map((d) => (
          <section
            key={d.key}
            className="domain"
            aria-labelledby={`domain-${d.key}`}
            data-domain-detail={d.key}
          >
            <h3 id={`domain-${d.key}`} className="domain__title">
              {d.name}
            </h3>
            <ScaleRow v={{ ...d, name: `${d.name}: punteggio complessivo` }} headingLevel="none" />
            <p className="muted small">
              {it.report.sumLabel(d.score.sum, d.score.min, d.score.max, d.score.nItems)}
            </p>
            {d.nonStandard && <p className="nonstandard">{it.report.nonStandard}</p>}
            <p>{d.text}</p>
            <h4 className="facets-title">{it.report.facetsTitle(d.facets.length)}</h4>
            <ul className="facets">
              {d.facets.map((f) => (
                <li key={f.key} className="facet" data-facet={f.key}>
                  <ScaleRow v={f} headingLevel={5} />
                  {f.note && <p className="facet__note">{f.note}</p>}
                  <p className="facet__text">{f.text}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </section>

      <HowToRead withNorms={!!model.norms} />

      <ReportActions
        instrument={instrument}
        session={session}
        model={model}
        onRestart={onRestart}
        onErase={onErase}
        onImport={onImport}
      />
    </article>
  );
}
