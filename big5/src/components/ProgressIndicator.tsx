import { it } from '../i18n/it';

export function ProgressIndicator({ current, total }: { current: number; total: number }) {
  const pct = (current / total) * 100;
  return (
    <div className="progress">
      <span className="progress__count" aria-hidden="true">
        {it.questions.progress(current, total)}
      </span>
      <div
        className="progress__track"
        role="progressbar"
        aria-label={it.questions.progressLabel(current, total)}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current}
        aria-valuetext={it.questions.progressLabel(current, total)}
      >
        <div className="progress__bar" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
