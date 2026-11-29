import { useId, useRef, useState } from 'react';
import { it } from '../i18n/it';
import { ImportError, parseImport } from '../lib/exportImport';
import type { Session } from '../lib/session';
import type { Instrument, InstrumentItem } from '../lib/types';

interface Props {
  instrument: Instrument<InstrumentItem>;
  onImport: (s: Session) => void;
  label?: string;
}

/** File picker for a JSON export; reads the file locally (FileReader), never uploads it. */
export function ImportButton({ instrument, onImport, label = it.report.importJson }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const errId = useId();

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const s = parseImport(await file.text(), instrument);
      setError(null);
      onImport(s);
    } catch (e) {
      setError(it.report.importError(e instanceof ImportError ? e.message : 'errore di lettura.'));
    } finally {
      if (input.current) input.current.value = '';
    }
  };

  return (
    <>
      <button
        type="button"
        className="btn"
        onClick={() => input.current?.click()}
        aria-describedby={error ? errId : undefined}
      >
        {label}
      </button>
      <input
        ref={input}
        type="file"
        accept="application/json,.json"
        className="visually-hidden"
        tabIndex={-1}
        aria-hidden="true"
        data-testid="import-input"
        onChange={(e) => void onFile(e.target.files?.[0])}
      />
      {error && (
        <p id={errId} role="alert" className="import-error">
          {error}
        </p>
      )}
    </>
  );
}
