import { it } from '../i18n/it';
import type { ReportModel } from '../lib/report';
import type { Session } from '../lib/session';
import type { Instrument, InstrumentItem } from '../lib/types';

interface Props {
  instrument: Instrument<InstrumentItem>;
  session: Session;
  model: ReportModel;
  onRestart: () => void;
  onErase: () => void;
  onImport: (s: Session) => void;
}

export function ReportActions({ onRestart, onErase }: Props) {
  return (
    <section className="report-actions no-print" aria-labelledby="actions-title">
      <h2 id="actions-title">{it.report.actionsTitle}</h2>
      <div className="actions">
        <button type="button" className="btn btn--primary" onClick={() => window.print()}>
          {it.report.print}
        </button>
        <button type="button" className="btn" onClick={onRestart}>
          {it.report.restart}
        </button>
        <button
          type="button"
          className="btn btn--danger"
          onClick={() => {
            if (window.confirm(it.report.eraseConfirm)) onErase();
          }}
        >
          {it.report.erase}
        </button>
      </div>
    </section>
  );
}
