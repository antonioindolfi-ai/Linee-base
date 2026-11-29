// Parser for the IPIP Italian IPIP-NEO-120 page (https://ipip.ori.org/ItalianIPIP-NEO-120.htm).
// Only whitespace and Unicode (NFC) are normalised; every other character is kept as in the source.
import { parse } from 'node-html-parser';

export type Domain = 'N' | 'E' | 'O' | 'A' | 'C';
export type Keyed = 'plus' | 'minus';

export interface IpipItem {
  n: number;
  domain: Domain;
  facet: number;
  keyed: Keyed;
  facetEn: string;
  facetIt: string;
  textEn: string;
  textIt: string;
  source: 'ipip';
}

/** Collapse whitespace (including NBSP and line breaks) and apply Unicode NFC. */
export function normalizeText(s: string): string {
  return s
    .normalize('NFC')
    .replace(/\s+/g, ' ') // JS \s includes NBSP and line breaks
    .trim();
}

// Key sign may be ASCII hyphen, en dash or minus sign.
const KEY_RE = /^([+\-–−])\s*([NEOAC])\s*([1-6])$/;

export function parseKey(raw: string): { keyed: Keyed; domain: Domain; facet: number } {
  const m = KEY_RE.exec(normalizeText(raw));
  if (!m) throw new Error(`Unrecognised Key value: "${raw}"`);
  return {
    keyed: m[1] === '+' ? 'plus' : 'minus',
    domain: m[2] as Domain,
    facet: Number(m[3]),
  };
}

const HEADERS = {
  n: 'short#',
  key: 'key',
  facetEn: 'facet',
  textEn: 'english items',
  facetIt: 'italian facet',
  textIt: 'italian items',
} as const;

export function parseIpipHtml(html: string): IpipItem[] {
  const root = parse(html);
  const rows = root.querySelectorAll('tr');
  const headerIdx = rows.findIndex((r) =>
    r.querySelectorAll('td,th').some((c) => normalizeText(c.text).toLowerCase() === HEADERS.n),
  );
  if (headerIdx < 0) throw new Error('Header row ("Short#") not found');

  const headerCells = rows[headerIdx]!.querySelectorAll('td,th').map((c) =>
    normalizeText(c.text).toLowerCase(),
  );
  const col = {} as Record<keyof typeof HEADERS, number>;
  for (const [k, label] of Object.entries(HEADERS) as [keyof typeof HEADERS, string][]) {
    const i = headerCells.indexOf(label);
    if (i < 0) throw new Error(`Column "${label}" not found in header`);
    col[k] = i;
  }

  const items: IpipItem[] = [];
  for (const row of rows.slice(headerIdx + 1)) {
    const cells = row.querySelectorAll('td,th').map((c) => normalizeText(c.text));
    const nRaw = cells[col.n] ?? '';
    if (!/^\d+$/.test(nRaw)) continue; // skip non-item rows
    const { keyed, domain, facet } = parseKey(cells[col.key] ?? '');
    items.push({
      n: Number(nRaw),
      domain,
      facet,
      keyed,
      facetEn: cells[col.facetEn] ?? '',
      facetIt: cells[col.facetIt] ?? '',
      textEn: cells[col.textEn] ?? '',
      textIt: cells[col.textIt] ?? '',
      source: 'ipip',
    });
  }
  return items;
}
