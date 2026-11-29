// Generic instrument model: any inventory whose items carry {n, domain, facet, keyed}.

export type Keyed = 'plus' | 'minus';
export type Likert = 1 | 2 | 3 | 4 | 5;

export interface ItemDef {
  n: number;
  domain: string;
  facet: number;
  keyed: Keyed;
}

export interface InstrumentItem extends ItemDef {
  facetEn: string;
  facetIt: string;
  textEn: string;
  textIt: string;
  source: string;
}

export interface Instrument<I extends ItemDef = InstrumentItem> {
  id: string;
  name: string;
  language: string;
  version: string;
  source: { type: string; url: string; translator?: string; sha256?: string };
  items: I[];
}

/** Responses keyed by item number. */
export type Responses = Readonly<Record<number, Likert | undefined>>;

export type Band = 'low' | 'intermediate' | 'high';
