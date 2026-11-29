import { it } from '../i18n/it';
import type { ScaleView } from '../lib/report';
import { ScoreBar } from './ScoreBar';

type Level = 3 | 4 | 5 | 'none';

/** Name, bar, value and band for one domain or facet. */
export function ScaleRow({ v, headingLevel }: { v: ScaleView; headingLevel: Level }) {
  const shown = Math.round(v.value);
  const band = it.report.bands[v.band];
  const Name = headingLevel === 'none' ? 'span' : (`h${headingLevel}` as const);
  return (
    <div className="scale-row">
      <div className="scale-row__head">
        <Name className="scale-row__name">{v.name}</Name>
        <span className="scale-row__value" aria-hidden="true">
          {it.report.valueLabel(v.metric, shown)}
        </span>
        <span className={`badge badge--${v.band}`} aria-hidden="true">
          {band}
        </span>
      </div>
      <ScoreBar
        value={v.value}
        band={v.band}
        thresholds={v.thresholds}
        metric={v.metric}
        label={it.report.barAria(v.name, v.metric, shown, band)}
      />
    </div>
  );
}
