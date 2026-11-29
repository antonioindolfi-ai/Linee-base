# Web app «Test Big Five» — IPIP-NEO-120 in italiano

> Specifica originale del progetto (prompt iniziale), conservata come riferimento vincolante.

## 1. Obiettivo
Costruisci in questo repository una web app mobile-first, in italiano, che:
- somministra il questionario IPIP-NEO-120 (Johnson, 2014): 120 item IPIP di pubblico dominio, 5 domini, 30 faccette;
- calcola i punteggi secondo la chiave ufficiale;
- restituisce un report chiaro, neutro, stampabile ed esportabile;
- funziona interamente nel browser.
Lavora come sviluppatore senior front-end con competenze di psicometria applicata. Codice e commenti in inglese; interfaccia e documentazione in italiano.

## 2. Regole vincolanti
1. Fedeltà allo strumento: testo, ordine, chiave e scala degli item provengono esclusivamente dalle fonti della sezione 3. Davanti a un dato mancante o ambiguo, fermati e chiedimi.
2. Privacy by design: risposte e risultati restano sul dispositivo. Zero backend, analytics, cookie e chiamate di rete a runtime; font e risorse inclusi nel bundle.
3. Uso descrittivo: avviso visibile in apertura e nel report. Strumento di autoconoscenza, privo di valore clinico o diagnostico, escluso da selezione e valutazione del personale.
4. Tono: italiano chiaro, neutro, seconda persona; ogni polo di ogni tratto ha punti di forza e costi.
5. Accessibilità: WCAG 2.2 AA (tastiera, focus visibile, ARIA, contrasto, target touch ≥ 44 px).
6. Dipendenze: solo quelle della sezione 10; per altre chiedimi conferma. Le scelte prese in autonomia vanno in docs/DECISIONS.md.

## 3. Fonti dei dati
- Fonte primaria: traduzione italiana di Michelangelo Vianello pubblicata da IPIP, https://ipip.ori.org/ItalianIPIP-NEO-120.htm (colonne: Short#, Key, Facet, English Items, Italian Facet, Italian Items).
- Crea scripts/import-ipip.ts: scarica la pagina (oppure legge vendor/ipip/ItalianIPIP-NEO-120.htm, se presente), estrae la tabella con un parser HTML e genera src/data/ipip-neo-120.json con i campi n, domain (N|E|O|A|C), facet (1–6), keyed (plus|minus), facetEn, facetIt, textEn, textIt, source. Il segno della colonna Key può essere -, – oppure −. Committa il JSON: app e test lavorano offline.
- Testi: normalizza soltanto spazi e Unicode (NFC); tutto il resto resta identico alla fonte. Dubbi di traduzione in docs/REVIEW.md; controlla in particolare l'item 21 (N5, "Go on binges": eccessi, abbuffate) e gli item 28 e 88 (O6, "liberal" in senso statunitense ≈ progressista).
- Pagina irraggiungibile: fermati e chiedimi come procedere.
- Fallback, solo su mia conferma esplicita: data/it/questions.json del pacchetto npm @alheimsins/b5-johnson-120-ipip-neo-pi-r (licenza MIT, traduzione comunitaria), con source = "community" ed etichetta visibile nell'app.

## 4. Controlli di integrità (test automatici sul JSON generato)
- 120 item; n da 1 a 120, unici; textIt e textEn presenti.
- Posizione: per l'item n, p = (n − 1) mod 30, facet = ⌊p / 5⌋ + 1, domain = "NEOAC"[p mod 5]. La colonna Key della fonte (es. "+N1", "-A6") coincide con domain, facet e keyed.
- 4 item per faccetta, 24 per dominio.
- Chiave negativa (55 item): 9, 19, 24, 30, 39, 40, 48, 49, 51, 53, 54, 60, 62, 67, 68, 69, 70, 73, 74, 75, 78, 79, 80, 81, 83, 84, 85, 88, 89, 90, 92, 94, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 113, 114, 115, 116, 118, 119, 120. Gli altri 65 item hanno chiave positiva.
- Se un controllo fallisce: fermati e riportami le differenze. I dati restano quelli della fonte.

## 5. Somministrazione
- Flusso: Intro (cosa misura, durata indicativa 15–20 minuti, privacy, avviso) → Consegna → 120 item → Report.
- Consegna: «Troverai frasi che descrivono comportamenti. Indica quanto ciascuna ti descrive. Descriviti come sei generalmente adesso, indipendentemente da come vorresti essere in futuro, e come ti vedi sinceramente rispetto a persone che conosci, del tuo stesso sesso e di età simile. Le risposte restano sul tuo dispositivo.»
- Scala con etichetta su ogni opzione: 1 Decisamente falso per me · 2 Abbastanza falso per me · 3 Né vero né falso · 4 Abbastanza vero per me · 5 Decisamente vero per me (resa delle etichette IPIP "Very Inaccurate … Very Accurate"; se la fonte riporta etichette italiane, usa quelle).
- Ordine originale 1–120; un item per schermata su mobile; avanzamento automatico dopo la risposta (~250 ms); pulsante Indietro; indicatore "n/120"; tasti 1–5 su desktop.
- Ogni item richiede una risposta. Salvataggio automatico in localStorage (chiave versionata, letture e scritture in try/catch), ripresa dal punto lasciato, tempo di risposta registrato per ogni item.
- Opzione di configurazione omitFacetO6 (default false): esclude i 4 item della faccetta O6, che riguardano orientamenti politici; Apertura calcolata su 20 item ed etichettata come punteggio fuori standard.

## 6. Scoring (funzioni pure in src/lib/scoring.ts)
- Item: s = r se plus, s = 6 − r se minus (r = 1…5).
- Faccetta: somma di 4 item (4–20). Dominio: somma di 24 item (24–120).
- Media item = somma / numero di item. POMP (percent of maximum possible) = (somma − min) / (max − min) × 100.
- Calcoli a precisione piena; arrotondamento solo in visualizzazione (interi).
- Motore generico: legge da JSON qualsiasi strumento con item {n, domain, facet, keyed}, così una versione breve si aggiunge con un nuovo file di dati.

## 7. Interpretazione
- Default senza norme: fasce sulla media item, < 2,5 basso, da 2,5 a 3,5 intermedio (estremi inclusi), > 3,5 alto, con la dicitura «posizione sulla scala di risposta». Soglie in src/config.ts.
- Norme facoltative in src/data/norms.json (fonte, campione, N, anno; media e DS per dominio e faccetta; opzionale per sesso e fascia d'età): z = (somma − M) / DS; percentile = Φ(z) × 100, mostrato tra 1 e 99; fasce < 30 basso, 30–70 intermedio, > 70 alto; fonte del campione sempre visibile. I valori normativi arrivano solo da un file che fornisco io: IPIP raccomanda norme locali, calcolate sul gruppo di riferimento.
- Φ con errore assoluto < 1e-6; test: Φ(0) = 0,5; Φ(1) = 0,841345; Φ(1,96) = 0,975002; Φ(−1,96) = 0,024998.

## 8. Qualità delle risposte (avvisi nel report; i punteggi restano calcolati)
- Sequenza di risposte identiche consecutive ≥ 10.
- Tempo mediano per item < 2 s.
- Coppie di item opposti con entrambe le risposte ≥ 4: (4, 94), (15, 105), (21, 51); avviso da 2 coppie in su.
- Soglie in src/config.ts, presentate nel report come indicatori euristici.

## 9. Report
- Riepilogo: 5 domini con barra orizzontale 0–100 (POMP oppure percentile), fascia e definizione in una riga.
- Dettaglio: per ogni dominio le 6 faccette, con barra e fascia.
- Nomi dei domini: Nevroticismo (N), Estroversione (E), Apertura all'esperienza (O), Gradevolezza (A), Coscienziosità (C). Nomi delle faccette: colonna Italian Facet della fonte.
- Testi in src/content/descrizioni.it.json: dominio × fascia (5 × 3, 50–80 parole) e faccetta × fascia (30 × 3, 20–40 parole), con comportamenti tipici, contesti favorevoli e punti di attenzione; lessico quotidiano, privo di termini clinici.
- «Come leggere i risultati»: cosa misurano i Big Five, limiti dell'autovalutazione, errore di misura (fasce orientative, prudenza vicino alle soglie), fonte, licenza e traduzione degli item.
- Azioni: Stampa/Salva PDF (CSS di stampa A4, interruzione di pagina tra domini), Esporta JSON (risposte, tempi, punteggi, versioni di strumento e app, data), Importa JSON, Rifai il test, Cancella i miei dati.

## 10. Stack e struttura
- Vite + React + TypeScript strict; CSS con variabili (tema chiaro e scuro); grafici in SVG nativo; stringhe UI in src/i18n/it.ts.
- Vitest + Testing Library; Playwright (viewport 390×844 e 1280×800) con axe; parser HTML a scelta (solo devDependency) per lo script di import.
- ESLint + Prettier; npm run check = typecheck + lint + test.
- Build statica in dist/, pronta per GitHub Pages (base path configurabile).
- Cartelle: src/data, src/lib (scoring, norms, quality, storage), src/content, src/components, src/screens, scripts, docs.

## 11. Criteri di accettazione
1. Integrità: tutti i controlli della sezione 4 superati.
2. Vettori di scoring, somma del dominio (POMP):
   - tutte 3 → ogni dominio 72 (50); ogni faccetta 12;
   - tutte 5 → N 92 (70,83) · E 96 (75) · O 72 (50) · A 52 (29,17) · C 68 (45,83);
   - tutte 1 → N 52 (29,17) · E 48 (25) · O 72 (50) · A 92 (70,83) · C 76 (54,17);
   - 5 sugli item plus e 1 sui minus → 120 (100) in ogni dominio; schema opposto → 24 (0).
3. Φ: valori di test entro 1e-6.
4. e2e: compilazione completa su mobile; ricarica a metà e ripresa; con "tutte 5" il report mostra E = 75 e l'avviso di sequenza identica; export e import JSON coerenti; «Cancella i miei dati» svuota lo storage.
5. Rete: Playwright registra zero richieste verso host esterni dopo il caricamento.
6. Accessibilità: axe senza violazioni serious o critical; Lighthouse Accessibilità ≥ 95.
7. Stampa: PDF A4 leggibile.

## 12. Modo di lavorare
1. Leggi tutto, presenta un piano (file, componenti, test, rischi) e attendi il mio OK.
2. Primo commit: questo prompt in docs/SPEC.md e un CLAUDE.md con le sezioni 2 e 4, così valgono anche nelle sessioni successive.
3. Milestone con commit piccoli: (a) import, integrità e scoring con test; (b) somministrazione; (c) report e testi; (d) export, stampa, accessibilità, e2e.
4. A ogni milestone esegui npm run check e riportami l'esito; per la UI verifica con screenshot Playwright mobile e desktop.
5. Chiusura: README (avvio, build, deploy, fonti, licenza, limiti) ed elenco delle deviazioni dal prompt.

## 13. Fonti da citare nell'app e nel README
- Johnson, J. A. (2014). Measuring thirty facets of the Five Factor Model with a 120-item public domain inventory: Development of the IPIP-NEO-120. Journal of Research in Personality, 51, 78–89.
- Goldberg, L. R., et al. (2006). The International Personality Item Pool and the future of public-domain personality measures. Journal of Research in Personality, 40, 84–96.
- Item IPIP di pubblico dominio (ipip.ori.org). Traduzione italiana di M. Vianello, pubblicata su ipip.ori.org; il progetto IPIP dichiara le traduzioni prive di propria verifica.
