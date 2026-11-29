# Decisioni prese in autonomia

Registro delle scelte non dettate esplicitamente da `docs/SPEC.md`.

## Progetto e strumenti

- **Posizione**: l'app vive nella sottocartella `big5/` del repository (scelta dell'utente).
  I file preesistenti alla radice non sono toccati.
- **Versioni**: ultime versioni stabili disponibili al 29/11/2026 (React 19, Vite 8, Vitest 5,
  TypeScript 6, ESLint 10). `@playwright/test` è fissato a `1.63.0`, la versione del Chromium
  preinstallato nel container.
- **Esecuzione di `scripts/import-ipip.ts`**: con `node` (type stripping nativo di Node ≥ 22.18),
  senza aggiungere `tsx`.
- **Parser HTML**: `node-html-parser` (devDependency).
- **Lighthouse**: eseguito una tantum con `npx lighthouse` sul Chromium installato, senza
  aggiungerlo a `package.json` (approvato dall'utente).
- **Font**: solo font di sistema (`system-ui`), quindi nessun file di font e nessuna richiesta di rete.
- **Base path**: `BASE_PATH` al momento della build (es. `/Linee-base/`); default relativo `./`.

## Dati

- **Formato del JSON**: un oggetto `{ id, name, language, version, source, items[] }`. Ogni item ha
  i campi richiesti dalla specifica. I metadati (URL, traduttore, hash SHA-256 della pagina)
  rendono verificabile la provenienza.
- **Copia della fonte**: la pagina scaricata è committata in `vendor/ipip/` e un test verifica che il
  JSON coincida con un nuovo parsing della fonte.
- **Normalizzazione**: `\s+` → spazio singolo, `trim`, NFC. La punteggiatura resta invariata (gli item
  inglesi terminano con il punto, quelli italiani no, come nella fonte).
- **Colonne del parser**: individuate dall'intestazione ("Short#", "Key", …), non da posizioni fisse.

## Calcoli

- **Φ**: serie di Marsaglia (2004) a precisione doppia (errore ≈ 1e-15), più accurata del requisito
  di 1e-6. Φ(0) vale esattamente 0,5.
- **Risposte mancanti**: lo scoring solleva un errore se manca la risposta a un item attivo, per
  evitare punteggi calcolati in silenzio su dati parziali.
- **Fasce sui percentili**: calcolate sul percentile non arrotondato; il valore mostrato è limitato
  all'intervallo 1–99.
- **Gruppo normativo**: tra i gruppi compatibili con sesso ed età si sceglie il più specifico.
- **Sequenze identiche**: calcolate nell'ordine di somministrazione; con O6 esclusa, i 4 item non
  somministrati non spezzano la sequenza (vengono saltati).
- **Coppie opposte**: contano solo le coppie i cui item sono stati entrambi somministrati.
