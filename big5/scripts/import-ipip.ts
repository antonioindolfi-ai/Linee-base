// Usage: npm run import:ipip
// Reads vendor/ipip/ItalianIPIP-NEO-120.htm if present, otherwise downloads the page,
// then writes src/data/ipip-neo-120.json. Run with Node >= 22.18 (native type stripping).
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseIpipHtml } from './ipip-parse.ts';

const SOURCE_URL = 'https://ipip.ori.org/ItalianIPIP-NEO-120.htm';
const here = dirname(fileURLToPath(import.meta.url));
const vendorPath = resolve(here, '../vendor/ipip/ItalianIPIP-NEO-120.htm');
const outPath = resolve(here, '../src/data/ipip-neo-120.json');

async function loadHtml(): Promise<{ html: string; origin: string }> {
  if (existsSync(vendorPath)) {
    return {
      html: readFileSync(vendorPath, 'utf8'),
      origin: 'vendor/ipip/ItalianIPIP-NEO-120.htm',
    };
  }
  const res = await fetch(SOURCE_URL);
  if (!res.ok) throw new Error(`Download failed: HTTP ${res.status}`);
  const html = await res.text();
  mkdirSync(dirname(vendorPath), { recursive: true });
  writeFileSync(vendorPath, html, 'utf8');
  return { html, origin: SOURCE_URL };
}

const { html, origin } = await loadHtml();
const items = parseIpipHtml(html).sort((a, b) => a.n - b.n);
if (items.length !== 120) {
  console.error(`Expected 120 items, found ${items.length}. Stopping: check the source.`);
  process.exit(1);
}

const instrument = {
  id: 'ipip-neo-120-it',
  name: 'IPIP-NEO-120',
  language: 'it',
  version: '1.0.0',
  source: {
    type: 'ipip',
    url: SOURCE_URL,
    translator: 'Michelangelo Vianello',
    sha256: createHash('sha256').update(html).digest('hex'),
  },
  items,
};

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify(instrument, null, 2) + '\n', 'utf8');
console.log(`Wrote ${items.length} items to ${outPath} (from ${origin})`);
