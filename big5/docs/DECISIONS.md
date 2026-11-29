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

## Somministrazione (milestone b)

- **Correzioni solo in visualizzazione** (decise dall'utente, vedi `src/content/overrides.it.ts`):
  item 34 «Creo» → «Credo»; faccetta N5 mostrata come «Eccessi (controllo degli impulsi, scala
  inversa)». Il JSON resta identico alla fonte e un test verifica che il testo sorgente
  corrisponda a quello atteso dall'override.
- **Note nel report** per N3 (non è una diagnosi), N5 e O6 (orientamento progressista).
- **Opzioni di risposta come pulsanti** (`aria-pressed`) in un gruppo etichettato, non come radio.
  Con l'avanzamento automatico, le frecce di un radiogroup nativo selezionerebbero e farebbero
  avanzare per errore. Tab/Invio/Spazio e i tasti 1–5 funzionano sempre.
- **Focus**: a ogni nuova frase il focus va al testo dell'item (h1), così lo screen reader lo legge.
- **Pulsante «Avanti»**: attivo solo se la frase ha già una risposta; serve dopo «Indietro» per
  proseguire senza cambiare risposta. Non si possono saltare item.
- **Tempo di risposta**: misurato dalla comparsa della frase alla risposta (`performance.now`),
  arrotondato al ms. Se si risponde di nuovo dopo «Indietro», si registra l'ultimo tempo e si conta
  il numero di risposte date (`answerCount`).
- **Ripresa**: alla riapertura l'app torna esattamente alla schermata e alla frase salvate.
- **Opzione O6**: modificabile nell'Intro solo prima della prima risposta. Default da `config.ts`.
- **Archiviazione non disponibile**: l'app funziona comunque e mostra un avviso durante il
  questionario.
- **Content Security Policy** con `connect-src 'none'`, inserita solo nella build di produzione:
  il browser stesso blocca qualunque chiamata di rete.
