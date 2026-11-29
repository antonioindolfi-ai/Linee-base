import { it } from '../i18n/it';

export function Disclaimer({ compact = false }: { compact?: boolean }) {
  return (
    <aside className={`disclaimer${compact ? ' disclaimer--compact' : ''}`} aria-label="Avviso">
      {!compact && <h2 className="disclaimer__title">{it.disclaimerTitle}</h2>}
      <p>{it.disclaimer}</p>
    </aside>
  );
}
