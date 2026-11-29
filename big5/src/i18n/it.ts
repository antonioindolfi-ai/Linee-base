// Italian UI strings. Interpretive texts live in src/content/descrizioni.it.json.

export const it = {
  appTitle: 'Test Big Five',
  appSubtitle: 'IPIP-NEO-120 · 120 frasi, 5 tratti, 30 faccette',

  disclaimerTitle: 'Prima di iniziare',
  disclaimer:
    'Questo test è uno strumento di autoconoscenza. Non ha valore clinico o diagnostico e non va usato per selezionare o valutare il personale.',

  intro: {
    whatTitle: 'Cosa misura',
    what: 'Il test descrive alcuni aspetti stabili del tuo modo di essere secondo il modello dei cinque grandi fattori di personalità (Big Five): Nevroticismo, Estroversione, Apertura all’esperienza, Gradevolezza e Coscienziosità. Ogni tratto è articolato in sei faccette, per un totale di trenta.',
    durationTitle: 'Quanto dura',
    duration:
      'Sono 120 frasi brevi. Servono indicativamente 15–20 minuti. Puoi interrompere quando vuoi e riprendere più tardi dallo stesso punto.',
    privacyTitle: 'Privacy',
    privacy:
      'Le risposte e i risultati restano solo su questo dispositivo, salvati nel browser. Nessun dato viene inviato in rete: non ci sono server, cookie o statistiche di utilizzo. Puoi cancellare tutto in qualsiasi momento.',
    omitO6Label: 'Escludi le 4 frasi sugli orientamenti politici',
    omitO6Help:
      'Riguardano la faccetta «Liberalismo». Se le escludi, il punteggio di Apertura all’esperienza è calcolato su 20 frasi invece di 24 ed è un punteggio fuori standard, non confrontabile con quello completo.',
    start: 'Inizia',
    resume: (done: number, total: number) => `Riprendi (${done}/${total})`,
    restart: 'Ricomincia da capo',
    viewReport: 'Vedi il report',
    importJson: 'Importa risultati salvati (JSON)',
    erased: 'I tuoi dati sono stati cancellati da questo dispositivo.',
    restartConfirm:
      'Vuoi davvero ricominciare? Le risposte date finora su questo dispositivo verranno cancellate.',
    sourceNote:
      'Item IPIP di pubblico dominio (ipip.ori.org), traduzione italiana di M. Vianello. Il progetto IPIP pubblica le traduzioni senza verificarle.',
  },

  instructions: {
    title: 'Consegna',
    text: 'Troverai frasi che descrivono comportamenti. Indica quanto ciascuna ti descrive. Descriviti come sei generalmente adesso, indipendentemente da come vorresti essere in futuro, e come ti vedi sinceramente rispetto a persone che conosci, del tuo stesso sesso e di età simile. Le risposte restano sul tuo dispositivo.',
    howTo:
      'Dopo ogni risposta si passa da solo alla frase successiva. Con il pulsante «Indietro» puoi rivedere e cambiare le risposte. Da tastiera puoi rispondere con i tasti da 1 a 5.',
    begin: 'Comincia il questionario',
    back: 'Indietro',
  },

  scale: [
    'Decisamente falso per me',
    'Abbastanza falso per me',
    'Né vero né falso',
    'Abbastanza vero per me',
    'Decisamente vero per me',
  ] as const,

  questions: {
    progress: (n: number, total: number) => `${n}/${total}`,
    progressLabel: (n: number, total: number) => `Frase ${n} di ${total}`,
    scaleLegend: 'Quanto ti descrive questa frase?',
    back: 'Indietro',
    next: 'Avanti',
    keyboardHint: 'Tasti 1–5 per rispondere',
    storageWarning:
      'Il browser non consente di salvare i progressi: se chiudi la pagina, le risposte andranno perse.',
  },

  report: {
    title: 'Il tuo profilo',
    completedOn: (d: string) => `Questionario completato il ${d}.`,
    summaryTitle: 'Riepilogo',
    detailTitle: 'Dettaglio per tratto',
    facetsTitle: (n: number) => (n === 6 ? 'Le sei faccette' : `Le ${n} faccette`),
    bands: { low: 'Basso', intermediate: 'Intermedio', high: 'Alto' },
    pompCaption: 'posizione sulla scala di risposta',
    percentileCaption: 'percentile',
    valueLabel: (metric: 'pomp' | 'percentile', v: number) =>
      metric === 'pomp' ? `${v}/100` : `${v}° percentile`,
    barAria: (name: string, metric: 'pomp' | 'percentile', v: number, band: string) =>
      metric === 'pomp'
        ? `${name}: ${v} su 100, fascia ${band.toLowerCase()} (posizione sulla scala di risposta)`
        : `${name}: ${v}° percentile, fascia ${band.toLowerCase()}`,
    metricNotePomp:
      'Le barre indicano la posizione sulla scala di risposta: 0 se avessi scelto sempre la risposta del polo più basso, 100 se avessi scelto sempre quella del polo più alto. Non sono percentili e non ti confrontano con altre persone. I segni verticali indicano le soglie tra le fasce.',
    metricNoteNorms: (source: string, sample: string, n: number, year: number) =>
      `Le barre indicano il percentile rispetto al campione di riferimento: ${source} (${sample}; N = ${n}; ${year}). I segni verticali indicano le soglie tra le fasce (30 e 70).`,
    nonStandard:
      'Punteggio fuori standard: calcolato su 20 frasi invece di 24, perché hai escluso le frasi sugli orientamenti politici. Non è confrontabile con il punteggio completo.',
    sumLabel: (sum: number, min: number, max: number, n: number) =>
      `Punteggio grezzo ${sum} (da ${min} a ${max}, ${n} frasi)`,
    qualityTitle: 'Qualità delle risposte',
    qualityIntro:
      'Questi indicatori sono euristici: segnalano schemi di risposta insoliti, non errori certi. I punteggi sono comunque calcolati.',
    qualityRun: (n: number) =>
      `Hai dato la stessa risposta ${n} volte di fila. Lunghe sequenze di risposte identiche possono indicare risposte date senza leggere con attenzione.`,
    qualityFast: (sec: string) =>
      `Il tempo mediano di risposta è stato di ${sec} secondi per frase. Risposte molto rapide possono essere meno accurate.`,
    qualityPairs: (list: string) =>
      `Hai espresso accordo con entrambe le frasi di significato opposto in queste coppie: ${list}.`,
    qualityNone: 'Nessun indicatore segnala schemi di risposta insoliti.',
    normsTitle: 'Dati di confronto',
    normsSex: 'Sesso (per scegliere il gruppo di confronto)',
    normsAge: 'Età',
    normsNone: 'Non indicato',
    normsFallback:
      'Nessun gruppo del campione corrisponde ai dati indicati: sono mostrati i punteggi sulla scala di risposta.',
    howTitle: 'Come leggere i risultati',
    how: {
      modelTitle: 'Che cosa misurano i Big Five',
      model:
        'Il modello dei cinque grandi fattori descrive differenze relativamente stabili tra le persone nel modo di pensare, sentire e comportarsi. Nessun polo è migliore dell’altro: ogni tratto, alto o basso, comporta vantaggi e costi a seconda delle situazioni. Il profilo descrive tendenze, non capacità né valore personale.',
      selfTitle: 'I limiti dell’autovalutazione',
      self: 'I risultati riflettono come ti descrivi oggi. L’umore del momento, il desiderio di dare una certa immagine e il modo personale di usare la scala influenzano le risposte. Chi ti conosce bene potrebbe descriverti in modo un po’ diverso.',
      errorTitle: 'L’errore di misura',
      error:
        'Ogni punteggio contiene un margine di errore, più ampio per le faccette (4 frasi) che per i tratti (24 frasi). Le fasce sono orientative: un punteggio vicino a una soglia potrebbe cadere nella fascia accanto ripetendo il test. Leggi con prudenza le differenze piccole.',
      bandsTitle: 'Come sono calcolate le fasce',
      bandsPomp:
        'Non sono disponibili dati di riferimento sulla popolazione. Le fasce si basano quindi sulla media delle tue risposte da 1 a 5, dopo aver invertito le frasi formulate al contrario: sotto 2,5 basso, da 2,5 a 3,5 intermedio, sopra 3,5 alto. Indicano la posizione sulla scala di risposta, non un confronto con altre persone.',
      bandsNorms:
        'Il punteggio è confrontato con un campione di riferimento: il percentile indica la percentuale di persone del campione con un punteggio inferiore al tuo. Sotto il 30° percentile basso, da 30 a 70 intermedio, sopra 70 alto.',
      sourceTitle: 'Fonte, licenza e traduzione',
      source:
        'Le 120 frasi provengono dall’IPIP-NEO-120 (Johnson, 2014), costruito con item dell’International Personality Item Pool, di pubblico dominio. La traduzione italiana è di Michelangelo Vianello ed è pubblicata su ipip.ori.org; il progetto IPIP pubblica le traduzioni senza verificarle. Due correzioni sono applicate solo in visualizzazione: il refuso dell’item 34 («Creo» per «Credo») e il nome della faccetta N5, che nella traduzione ha polarità opposta alla scala.',
    },
    sourcesTitle: 'Riferimenti',
    actionsTitle: 'Azioni',
    print: 'Stampa / Salva PDF',
    exportJson: 'Esporta JSON',
    importJson: 'Importa JSON',
    restart: 'Rifai il test',
    erase: 'Cancella i miei dati',
    eraseConfirm:
      'Vuoi cancellare tutte le risposte e i risultati salvati su questo dispositivo? L’operazione non si può annullare.',
    importOk: 'File importato correttamente.',
    importError: (why: string) => `Impossibile importare il file: ${why}`,
  },
} as const;

export const references = [
  'Johnson, J. A. (2014). Measuring thirty facets of the Five Factor Model with a 120-item public domain inventory: Development of the IPIP-NEO-120. Journal of Research in Personality, 51, 78–89.',
  'Goldberg, L. R., et al. (2006). The International Personality Item Pool and the future of public-domain personality measures. Journal of Research in Personality, 40, 84–96.',
  'Item IPIP di pubblico dominio (ipip.ori.org). Traduzione italiana di M. Vianello, pubblicata su ipip.ori.org; il progetto IPIP dichiara le traduzioni prive di propria verifica.',
] as const;

export type Strings = typeof it;
