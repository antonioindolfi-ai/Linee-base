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
} as const;

export type Strings = typeof it;
