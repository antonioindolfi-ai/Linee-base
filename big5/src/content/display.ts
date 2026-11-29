import type { InstrumentItem } from '../lib/types';
import { facetNameOverrides, itemTextOverrides } from './overrides.it';

export function itemText(item: Pick<InstrumentItem, 'n' | 'textIt'>): string {
  const o = itemTextOverrides[item.n];
  return o && o.source === item.textIt ? o.display : item.textIt;
}

export function facetName(key: string, sourceName: string): string {
  const o = facetNameOverrides[key];
  return o && o.source === sourceName ? o.display : sourceName;
}
