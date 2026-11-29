import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import {
  answerRange,
  domainValue,
  startQuestionnaire,
  STORAGE_KEY,
  trackExternalRequests,
} from './helpers.ts';

const varied = (n: number) => ((n * 7 + Math.floor(n / 3)) % 5) + 1;

test('full administration on mobile by tapping, no external requests', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'mobile only');
  const external = trackExternalRequests(page);
  await startQuestionnaire(page);
  await answerRange(page, 1, 120, varied, 'tap');
  await expect(page.getByRole('heading', { name: 'Il tuo profilo' })).toBeVisible();
  for (const d of ['N', 'E', 'O', 'A', 'C']) {
    await expect(page.locator(`[data-domain="${d}"]`)).toBeVisible();
  }
  await expect(page.locator('[data-facet]')).toHaveCount(30);
  expect(external).toEqual([]);
});

test('reload halfway and resume from the same point', async ({ page }) => {
  const external = trackExternalRequests(page);
  await startQuestionnaire(page);
  await answerRange(page, 1, 12, varied, 'keys');
  await expect(page.getByText('13/120', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText('13/120', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: /Indietro/ }).click();
  await expect(page.getByText('12/120', { exact: true })).toBeVisible();
  await expect(
    page.getByRole('button', {
      name: /Abbastanza falso|Decisamente|Né vero|Abbastanza vero/,
      pressed: true,
    }),
  ).toHaveCount(1);
  const saved = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), STORAGE_KEY);
  expect(Object.keys(saved.responses)).toHaveLength(12);
  expect(Object.keys(saved.timesMs)).toHaveLength(12);
  expect(external).toEqual([]);
});

test('"all 5": E = 75 and identical-run warning', async ({ page }) => {
  await startQuestionnaire(page);
  await answerRange(page, 1, 120, () => 5, 'keys');
  await expect(page.getByRole('heading', { name: 'Il tuo profilo' })).toBeVisible();
  expect(await domainValue(page, 'E')).toBe('75/100');
  expect(await domainValue(page, 'N')).toBe('71/100');
  expect(await domainValue(page, 'O')).toBe('50/100');
  expect(await domainValue(page, 'A')).toBe('29/100');
  expect(await domainValue(page, 'C')).toBe('46/100');
  await expect(page.locator('[data-warning="run"]')).toContainText('120 volte di fila');
});

test('export, erase, import: consistent results', async ({ page }) => {
  await startQuestionnaire(page);
  await answerRange(page, 1, 120, varied, 'keys');
  await expect(page.getByRole('heading', { name: 'Il tuo profilo' })).toBeVisible();
  const before = await Promise.all(['N', 'E', 'O', 'A', 'C'].map((d) => domainValue(page, d)));

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Esporta JSON' }).click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/^big5-ipip-neo-120-\d{4}-\d{2}-\d{2}\.json$/);
  const path = await download.path();
  const exported = JSON.parse(await readFile(path, 'utf8'));
  expect(exported.responses).toHaveLength(120);
  expect(exported.responses[0]).toMatchObject({ n: 1, response: varied(1) });
  expect(typeof exported.responses[0].timeMs).toBe('number');
  expect(exported.instrument.id).toBe('ipip-neo-120-it');
  expect(exported.app.version).toBe('1.0.0');
  expect(Math.round(exported.scores.domains.E.pomp)).toBe(Number(before[1]!.split('/')[0]));

  page.once('dialog', (d) => void d.accept());
  await page.getByRole('button', { name: 'Cancella i miei dati' }).click();
  await expect(page.getByText('I tuoi dati sono stati cancellati')).toBeVisible();
  expect(await page.evaluate(() => localStorage.length)).toBe(0);

  await page.getByTestId('import-input').setInputFiles(path);
  await expect(page.getByRole('heading', { name: 'Il tuo profilo' })).toBeVisible();
  const after = await Promise.all(['N', 'E', 'O', 'A', 'C'].map((d) => domainValue(page, d)));
  expect(after).toEqual(before);
});

test('"Cancella i miei dati" empties the storage', async ({ page }) => {
  await startQuestionnaire(page);
  await answerRange(page, 1, 120, varied, 'keys');
  await expect(page.getByRole('heading', { name: 'Il tuo profilo' })).toBeVisible();
  expect(await page.evaluate((k) => localStorage.getItem(k), STORAGE_KEY)).not.toBeNull();
  page.once('dialog', (d) => void d.accept());
  await page.getByRole('button', { name: 'Cancella i miei dati' }).click();
  await expect(page.getByRole('button', { name: 'Inizia' })).toBeVisible();
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
  await page.reload();
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

test('omitting O6 gives 116 items and a non-standard Openness score', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('checkbox', { name: /orientamenti politici/ }).check();
  await page.getByRole('button', { name: 'Inizia' }).click();
  await page.getByRole('button', { name: 'Comincia il questionario' }).click();
  await answerRange(page, 1, 116, () => 3, 'keys', 116);
  await expect(page.locator('[data-domain="O"] .nonstandard')).toBeVisible();
  await expect(page.locator('[data-facet^="O"]')).toHaveCount(5);
});

test('print produces an A4 PDF', async ({ page, browserName }, info) => {
  test.skip(browserName !== 'chromium' || info.project.name !== 'desktop', 'PDF via Chromium');
  await startQuestionnaire(page);
  await answerRange(page, 1, 120, varied, 'keys');
  await expect(page.getByRole('heading', { name: 'Il tuo profilo' })).toBeVisible();
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByRole('button', { name: 'Esporta JSON' })).toBeHidden();
  const pdf = await page.pdf({ format: 'A4', printBackground: true });
  expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
  const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;
  expect(pages).toBeGreaterThanOrEqual(6);
});
