// Five labelled options rendered as toggle buttons inside a fieldset.
// Buttons (not radios) are used because answering auto-advances: with a native radio group,
// arrow-key navigation would select an option and advance unexpectedly.
import { it } from '../i18n/it';
import type { Likert } from '../lib/types';

interface Props {
  value: Likert | undefined;
  onSelect: (v: Likert) => void;
  disabled?: boolean;
}

const VALUES: readonly Likert[] = [1, 2, 3, 4, 5];

export function LikertScale({ value, onSelect, disabled = false }: Props) {
  return (
    <div className="likert" role="group" aria-label={it.questions.scaleLegend}>
      {VALUES.map((v) => (
        <button
          key={v}
          type="button"
          className="likert__option"
          aria-pressed={value === v}
          disabled={disabled}
          onClick={() => onSelect(v)}
          data-value={v}
        >
          <span className="likert__num" aria-hidden="true">
            {v}
          </span>
          <span className="likert__label">{it.scale[v - 1]}</span>
        </button>
      ))}
    </div>
  );
}
