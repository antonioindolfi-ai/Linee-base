# Test Big Five · IPIP-NEO-120 in italiano

Web app mobile-first che somministra il questionario di personalità **IPIP-NEO-120**
(Johnson, 2014): 120 item di pubblico dominio, 5 domini, 30 faccette. Calcola i punteggi secondo
la chiave ufficiale e restituisce un report descrittivo, stampabile ed esportabile.

**Funziona interamente nel browser.** Non ci sono server, analytics o cookie, e a runtime non parte
nessuna chiamata di rete: la Content Security Policy della build imposta `connect-src 'none'`.
Risposte e risultati restano nel `localStorage` del dispositivo e si cancellano con
«Cancella i miei dati».

> Strumento di autoconoscenza, privo di valore clinico o diagnostico. Non va usato per la selezione
> o la valutazione del personale.

## Avvio

Requisiti: Node.js ≥ 22.18, necessario anche per eseguire lo script di import TypeScript senza
compilazione.

```bash
cd big5
npm ci
npm run dev          # server di sviluppo (http://localhost:5173)
```

## Comandi

| Comando               | Cosa fa                                                                                         |
| --------------------- | ----------------------------------------------------------------------------------------------- |
| `npm run check`       | typecheck + lint (ESLint e Prettier) + test unitari (Vitest)                                    |
| `npm run e2e`         | test end-to-end Playwright (390×844 e 1280×800) con axe; esegue la build e avvia `vite preview` |
| `npm run build`       | build statica in `dist/`                                                                        |
| `npm run preview`     | serve la build in locale                                                                        |
| `npm run import:ipip` | rigenera `src/data/ipip-neo-120.json` dalla fonte IPIP                                          |

## Deploy su GitHub Pages

La versione compilata è committata nella cartella `big5-app/`, alla radice del repository. GitHub
Pages la pubblica insieme agli altri file del branch servito, ad esempio
`https://antonioindolfi-ai.github.io/Linee-base/big5-app/`. Oggi Pages pubblica il branch
`claude/fantacalcio-score-calculator-lvytmg`: la cartella `big5-app/` va aggiornata anche lì.

Per aggiornarla dopo una modifica:

```bash
cd big5
npm run build:pages   # build + copia di dist/ in ../big5-app/
git add ../big5-app && git commit -m "build: update big5-app"
```

La build usa un base path relativo (`./`), quindi funziona in qualunque sottocartella. Per un
percorso assoluto: `BASE_PATH=/percorso/ npm run build`.

## Struttura

```
big5/
├── scripts/            import-ipip.ts (scarica o legge la fonte) e parser con test
├── vendor/ipip/        copia della pagina sorgente IPIP (per lavorare offline e verificare)
├── src/
│   ├── data/           ipip-neo-120.json (generato), norms.json (vuoto: nessuna norma)
│   ├── lib/            scoring, bands, norms (Φ), quality, session, storage, report, exportImport
│   ├── content/        descrizioni.it.json, correzioni di visualizzazione (overrides.it.ts)
│   ├── components/     scala Likert, barre SVG, avvisi, azioni del report…
│   ├── screens/        Intro, Consegna, Questionario, Report
│   ├── i18n/it.ts      stringhe dell'interfaccia
│   └── config.ts       soglie (fasce, qualità), opzione omitFacetO6, chiave di storage
├── e2e/                test Playwright (flusso, rete, export/import, stampa, accessibilità)
└── docs/               SPEC.md, DECISIONS.md, REVIEW.md
```

## Punteggi e interpretazione

- **Punteggio dell'item**: r per gli item a chiave positiva, 6 − r per quelli a chiave negativa.
- **Somme**: faccetta di 4 item (4–20), dominio di 24 item (24–120).
- **POMP**: (somma − min) / (max − min) × 100, calcolato a precisione piena e arrotondato solo in
  visualizzazione.
- **Fasce senza norme** (default): basate sulla media per item. Sotto 2,5 basso, da 2,5 a 3,5
  intermedio, sopra 3,5 alto: indicano la «posizione sulla scala di risposta», non un confronto
  con altre persone.
- **Norme facoltative**: vanno inserite in `src/data/norms.json` (formato in `src/lib/norms.ts`).
  Il report calcola z e percentile (Φ con errore < 1e-12), con fasce < 30, 30–70, > 70, e mostra
  sempre la fonte del campione. IPIP raccomanda norme locali, calcolate sul gruppo di riferimento.
- **Qualità delle risposte**: tre indicatori euristici, con soglie in `config.ts`. Sequenza di
  risposte identiche ≥ 10; tempo mediano < 2 s; almeno 2 coppie di item opposti con entrambe le
  risposte ≥ 4.
- **Opzione `omitFacetO6`**: esclude i 4 item sugli orientamenti politici. Apertura viene calcolata
  su 20 item ed etichettata come punteggio fuori standard.

## Fonti e licenze

- Johnson, J. A. (2014). Measuring thirty facets of the Five Factor Model with a 120-item public
  domain inventory: Development of the IPIP-NEO-120. _Journal of Research in Personality, 51_, 78–89.
- Goldberg, L. R., et al. (2006). The International Personality Item Pool and the future of
  public-domain personality measures. _Journal of Research in Personality, 40_, 84–96.
- Item IPIP di pubblico dominio ([ipip.ori.org](https://ipip.ori.org)). Traduzione italiana di
  M. Vianello, pubblicata su ipip.ori.org
  ([pagina](https://ipip.ori.org/ItalianIPIP-NEO-120.htm)); il progetto IPIP dichiara le traduzioni
  prive di propria verifica.

Gli item e la traduzione sono riportati **identici alla fonte**: sono normalizzati solo spazi e
Unicode, e un test verifica la corrispondenza con la pagina in `vendor/ipip/`. Due correzioni,
approvate dal titolare del progetto, sono applicate **solo in visualizzazione**:

- item 34, refuso «Creo» → «Credo»;
- nome della faccetta N5, mostrato come «Eccessi (controllo degli impulsi, scala inversa)», perché
  l'etichetta originale ha polarità opposta alla scala.

Le altre osservazioni sulla traduzione sono in `docs/REVIEW.md`.

La licenza del codice dell'app non è ancora definita (vedi «Punti aperti»).

## Limiti

- **Autovalutazione**: i risultati riflettono come una persona si descrive in un dato momento.
- **Assenza di norme**: senza norme italiane il report non confronta con altre persone; le fasce
  descrivono la posizione sulla scala di risposta.
- **Errore di misura**: è sensibile, soprattutto sulle faccette (4 item); le fasce sono orientative.
- **Traduzione**: non è stata validata dal progetto IPIP. Alcuni item si discostano dall'originale
  (vedi `docs/REVIEW.md`) e diversi usano il maschile come forma generica.
- **Indicatori di qualità**: sono euristici e non hanno valore di controllo psicometrico.
- **Dati legati al browser**: risposte e risultati sono legati a quel browser e dispositivo. Una
  pulizia dei dati del sito li cancella: per conservarli usa «Esporta JSON».

## Deviazioni dalla specifica

1. **Posizione**: l'app è nella sottocartella `big5/` e non alla radice, su indicazione
   dell'utente.
2. **Correzioni di visualizzazione** (item 34, nome N5) e note su N3, N5 e O6, su indicazione
   dell'utente. Il JSON resta identico alla fonte.
3. **Etichette della scala**: si usano quelle della specifica, perché la pagina sorgente non riporta
   etichette italiane.
4. **Formato del JSON**: un oggetto con metadati (`id`, `version`, `source` con hash SHA-256) e
   l'array `items`, invece di un array semplice.
5. **Lighthouse**: eseguito con `npx lighthouse@12` sul Chromium installato, non aggiunto alle
   dipendenze (approvato). Risultato sulla pagina iniziale: Accessibilità 100 e Best practices 100,
   sia su mobile sia su desktop. Il report è verificato con axe negli e2e.
6. **Dipendenze implicite nello stack**: oltre a quelle nominate nella sezione 10, sono state
   aggiunte dipendenze di supporto necessarie a quello stack: `@vitejs/plugin-react`, `jsdom`,
   `@testing-library/jest-dom`, `@testing-library/user-event`, `@axe-core/playwright`,
   `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `globals`,
   `@types/*`. Il parser HTML scelto è `node-html-parser`.
7. **Import da Intro**: oltre che dal report, un file JSON esportato si può importare anche dalla
   schermata iniziale, per ripristinare i dati dopo averli cancellati.
8. **Deploy**: invece di un workflow GitHub Actions, la build è committata in `big5-app/` e
   pubblicata dal GitHub Pages già attivo sul repository (approvato).

## Punti aperti

- Licenza del codice dell'app (ad es. MIT): da decidere.
- Norme locali: da fornire in `src/data/norms.json` se disponibili.
