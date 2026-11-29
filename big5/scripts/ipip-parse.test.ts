// The committed JSON must equal a fresh parse of the vendored source page,
// and every Key cell of the source must agree with domain, facet and keyed.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parse } from 'node-html-parser';
import { describe, expect, it } from 'vitest';
import data from '../src/data/ipip-neo-120.json' with { type: 'json' };
import { normalizeText, parseIpipHtml, parseKey } from './ipip-parse.ts';

const html = readFileSync(
  resolve(import.meta.dirname, '../vendor/ipip/ItalianIPIP-NEO-120.htm'),
  'utf8',
);

describe('IPIP source parser', () => {
  it('accepts -, – and − as negative sign', () => {
    for (const s of ['-A6', '–A6', '−A6', ' - A 6 ']) {
      expect(parseKey(s)).toEqual({ keyed: 'minus', domain: 'A', facet: 6 });
    }
    expect(parseKey('+N1')).toEqual({ keyed: 'plus', domain: 'N', facet: 1 });
    expect(() => parseKey('N1')).toThrow();
    expect(() => parseKey('+X1')).toThrow();
  });

  it('normalises only whitespace and Unicode', () => {
    expect(
      normalizeText('  Porto a termine\r\n  i miei' + String.fromCharCode(0xa0) + 'compiti '),
    ).toBe('Porto a termine i miei compiti');
    expect(normalizeText('virtù')).toBe('virtù');
  });

  it('committed JSON equals a fresh parse of vendor/ipip', () => {
    expect(parseIpipHtml(html)).toEqual(data.items);
  });

  it('source Key column matches domain, facet and keyed for every item', () => {
    const rows = parse(html).querySelectorAll('tr');
    const keys = new Map<number, string>();
    for (const r of rows) {
      const c = r.querySelectorAll('td').map((x) => normalizeText(x.text));
      if (/^\d+$/.test(c[0] ?? '')) keys.set(Number(c[0]), c[2] ?? '');
    }
    expect(keys.size).toBe(120);
    for (const i of data.items) {
      const k = keys.get(i.n)!;
      const sign = i.keyed === 'plus' ? '+' : '-';
      expect(k.replace(/[–−]/, '-'), `item ${i.n}`).toBe(`${sign}${i.domain}${i.facet}`);
    }
  });
});
