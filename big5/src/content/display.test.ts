import { describe, expect, it } from 'vitest';
import { ipipNeo120 } from '../data/instrument';
import { facetName, itemText } from './display';
import { facetNameOverrides, itemTextOverrides } from './overrides.it';

describe('display-only overrides', () => {
  it('each override matches the current source text exactly', () => {
    for (const [n, o] of Object.entries(itemTextOverrides)) {
      expect(ipipNeo120.items.find((i) => i.n === Number(n))?.textIt).toBe(o.source);
    }
    for (const [k, o] of Object.entries(facetNameOverrides)) {
      const it0 = ipipNeo120.items.find((i) => `${i.domain}${i.facet}` === k);
      expect(it0?.facetIt).toBe(o.source);
    }
  });
  it('applies overrides only for display', () => {
    const i34 = ipipNeo120.items[33]!;
    expect(i34.textIt.startsWith('Creo')).toBe(true); // data untouched
    expect(itemText(i34)).toBe('Credo che gli altri abbiano buone intenzioni');
    expect(itemText(ipipNeo120.items[0]!)).toBe('Mi preoccupo spesso');
    expect(facetName('N5', 'Controllo degli impulsi')).toMatch(/^Eccessi/);
    expect(facetName('N1', 'Ansia')).toBe('Ansia');
  });
});
