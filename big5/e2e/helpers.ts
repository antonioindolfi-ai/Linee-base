import { expect, type Page } from '@playwright/test';

export const STORAGE_KEY = 'big5.ipip-neo-120.v1';

/** Records every request whose host is not the local preview server. */
export function trackExternalRequests(page: Page): string[] {
  const external: string[] = [];
  page.on('request', (req) => {
    const url = new URL(req.url());
    if (['data:', 'blob:'].includes(url.protocol)) return;
    if (url.hostname !== '127.0.0.1' && url.hostname !== 'localhost') external.push(req.url());
  });
  return external;
}

export async function startQuestionnaire(page: Page) {
  await page.goto('./');
  await page.getByRole('button', { name: 'Inizia' }).click();
  await page.getByRole('button', { name: 'Comincia il questionario' }).click();
  await expect(page.getByText('1/120', { exact: true })).toBeVisible();
}

const LABELS = [
  'Decisamente falso per me',
  'Abbastanza falso per me',
  'Né vero né falso',
  'Abbastanza vero per me',
  'Decisamente vero per me',
];

/**
 * Answer items from `from` to `to` (1-based positions) with value(n).
 * mode "tap" clicks the option buttons; mode "keys" presses 1–5.
 */
export async function answerRange(
  page: Page,
  from: number,
  to: number,
  value: (n: number) => number,
  mode: 'tap' | 'keys',
  total = 120,
) {
  for (let n = from; n <= to; n++) {
    await expect(page.getByText(`${n}/${total}`, { exact: true })).toBeVisible();
    const v = value(n);
    if (mode === 'tap') {
      await page.getByRole('button', { name: LABELS[v - 1]!, exact: true }).tap();
    } else {
      await page.keyboard.press(String(v));
    }
  }
}

export async function domainValue(page: Page, key: string): Promise<string> {
  return (await page.locator(`[data-domain="${key}"] .scale-row__value`).innerText()).trim();
}
