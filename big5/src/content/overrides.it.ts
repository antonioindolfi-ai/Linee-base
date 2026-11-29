// Display-only overrides approved by the project owner (see docs/REVIEW.md).
// The data file src/data/ipip-neo-120.json always stays identical to the source;
// these corrections are applied only when text is shown to the user.

export interface TextOverride {
  /** Exact text found in the source (guards against silent drift if the data changes). */
  source: string;
  display: string;
  reason: string;
}

export const itemTextOverrides: Readonly<Record<number, TextOverride>> = {
  34: {
    source: 'Creo che gli altri abbiano buone intenzioni',
    display: 'Credo che gli altri abbiano buone intenzioni',
    reason: 'Refuso nella fonte («Creo» per «Credo»).',
  },
};

export const facetNameOverrides: Readonly<Record<string, TextOverride>> = {
  N5: {
    source: 'Controllo degli impulsi',
    display: 'Eccessi (controllo degli impulsi, scala inversa)',
    reason:
      'Nella fonte l’etichetta ha polarità opposta alla scala: un punteggio alto indica tendenza agli eccessi.',
  },
};

/** Explanatory notes shown next to some facet names in the report. */
export const facetNotes: Readonly<Record<string, string>> = {
  N3: 'Descrive l’umore abituale nella vita di tutti i giorni; non è una diagnosi.',
  N5: 'Un punteggio alto indica che ti capita più spesso di cedere a desideri e tentazioni.',
  O6: 'Il nome della fonte è «Liberalismo», ma qui indica un orientamento progressista (nel senso statunitense di «liberal»), non il liberalismo classico.',
};
