// Horizontal 0–100 bar in native SVG, with tick marks at the band thresholds.
import type { Metric } from '../lib/report';
import type { Band } from '../lib/types';

interface Props {
  value: number; // 0–100
  band: Band;
  thresholds: [number, number];
  label: string; // accessible description
  metric: Metric;
}

export function ScoreBar({ value, band, thresholds, label }: Props) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <svg
      className={`scorebar scorebar--${band}`}
      viewBox="0 0 100 14"
      preserveAspectRatio="none"
      role="img"
      aria-label={label}
      focusable="false"
    >
      <rect className="scorebar__track" x="0" y="2" width="100" height="10" rx="2" />
      <rect className="scorebar__fill" x="0" y="2" width={v} height="10" rx="2" />
      {thresholds.map((t) => (
        <line
          key={t}
          className="scorebar__tick"
          x1={t}
          x2={t}
          y1="0"
          y2="14"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}
