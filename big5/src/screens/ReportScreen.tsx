// Provisional report (milestone b). Replaced by the full report in milestone c.
import { useMemo } from 'react';
import { excludedFacets, type Session } from '../lib/session';
import { scoreResponses } from '../lib/scoring';
import type { Instrument, InstrumentItem } from '../lib/types';

interface Props {
  instrument: Instrument<InstrumentItem>;
  session: Session;
  onRestart: () => void;
  onErase: () => void;
  onImport: (s: Session) => void;
}

export function ReportScreen({ instrument, session, onRestart }: Props) {
  const scores = useMemo(
    () =>
      scoreResponses(instrument.items, session.responses, {
        excludeFacets: excludedFacets(session),
      }),
    [instrument, session],
  );
  return (
    <section className="screen">
      <h1>Il tuo report</h1>
      <ul>
        {scores.domainOrder.map((d) => (
          <li key={d} data-domain={d}>
            {d}: {Math.round(scores.domains[d]!.pomp)}
          </li>
        ))}
      </ul>
      <button type="button" className="btn" onClick={onRestart}>
        Rifai il test
      </button>
    </section>
  );
}
