# CLAUDE.md — Test Big Five (IPIP-NEO-120)

L'app vive in `big5/` (sottocartella del repository). Specifica completa: `docs/SPEC.md`.
Codice e commenti in inglese; interfaccia e documentazione in italiano.
Scelte autonome: `docs/DECISIONS.md`. Dubbi di traduzione: `docs/REVIEW.md`.

## 2. Regole vincolanti

1. Fedeltà allo strumento: testo, ordine, chiave e scala degli item provengono esclusivamente dalle fonti della sezione 3. Davanti a un dato mancante o ambiguo, fermati e chiedimi.
2. Privacy by design: risposte e risultati restano sul dispositivo. Zero backend, analytics, cookie e chiamate di rete a runtime; font e risorse inclusi nel bundle.
3. Uso descrittivo: avviso visibile in apertura e nel report. Strumento di autoconoscenza, privo di valore clinico o diagnostico, escluso da selezione e valutazione del personale.
4. Tono: italiano chiaro, neutro, seconda persona; ogni polo di ogni tratto ha punti di forza e costi.
5. Accessibilità: WCAG 2.2 AA (tastiera, focus visibile, ARIA, contrasto, target touch ≥ 44 px).
6. Dipendenze: solo quelle della sezione 10; per altre chiedimi conferma. Le scelte prese in autonomia vanno in docs/DECISIONS.md.

## 4. Controlli di integrità (test automatici sul JSON generato)

- 120 item; n da 1 a 120, unici; textIt e textEn presenti.
- Posizione: per l'item n, p = (n − 1) mod 30, facet = ⌊p / 5⌋ + 1, domain = "NEOAC"[p mod 5]. La colonna Key della fonte (es. "+N1", "-A6") coincide con domain, facet e keyed.
- 4 item per faccetta, 24 per dominio.
- Chiave negativa (55 item): 9, 19, 24, 30, 39, 40, 48, 49, 51, 53, 54, 60, 62, 67, 68, 69, 70, 73, 74, 75, 78, 79, 80, 81, 83, 84, 85, 88, 89, 90, 92, 94, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 113, 114, 115, 116, 118, 119, 120. Gli altri 65 item hanno chiave positiva.
- Se un controllo fallisce: fermati e riportami le differenze. I dati restano quelli della fonte.

## Comandi

- `npm run check` = typecheck + lint + test (da eseguire a ogni milestone).
- `npm run e2e` = Playwright (build + preview, viewport 390×844 e 1280×800, axe, rete, stampa).
- `npm run import:ipip` rigenera `src/data/ipip-neo-120.json` dalla fonte (vendor/ipip o rete).
