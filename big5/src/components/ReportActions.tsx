import { it } from '../i18n/it';
import { buildExport, exportFileName } from '../lib/exportImport';
import type { ReportModel } from '../lib/report';
import type { Session } from '../lib/session';
import type { Instrument, InstrumentItem } from '../lib/types';
import { ImportButton } from './ImportButton';

interface Props {
  instrument: Instrument<InstrumentItem>;
  session: Session;
  model: ReportModel;
  onRestart: () => void;
  onErase: () => void;
  onImport: (s: Session) => void;
}

/** Save the export as a local file via a blob: URL (no network involved). */
function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

export function ReportActions({ instrument, session, model, onRestart, onErase, onImport }: Props) {
  return (
    <section className="report-actions no-print" aria-labelledby="actions-title">
      <h2 id="actions-title">{it.report.actionsTitle}</h2>
      <div className="actions">
        <button type="button" className="btn btn--primary" onClick={() => window.print()}>
          {it.report.print}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() =>
            download(
              exportFileName(),
              JSON.stringify(buildExport(instrument, session, model), null, 2),
            )
          }
        >
          {it.report.exportJson}
        </button>
        <ImportButton instrument={instrument} onImport={onImport} />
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
