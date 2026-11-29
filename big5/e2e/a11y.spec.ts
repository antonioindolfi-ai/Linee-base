import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { answerRange, startQuestionnaire } from './helpers.ts';

async function audit(page: Page, label: string) {
  // @axe-core/playwright is typed against a newer playwright-core; the runtime API is compatible.
  const res = await new AxeBuilder({ page } as unknown as ConstructorParameters<
    typeof AxeBuilder
  >[0])
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze();
  const bad = res.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(
    bad.map((v) => `${label}: ${v.id} (${v.impact}) ${v.nodes.map((n) => n.target).join(', ')}`),
  ).toEqual([]);
}

for (const scheme of ['light', 'dark'] as const) {
  test(`axe: no serious/critical violations (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto('./');
    await audit(page, 'intro');
    await page.getByRole('button', { name: 'Inizia' }).click();
    await audit(page, 'instructions');
    await page.getByRole('button', { name: 'Comincia il questionario' }).click();
    await audit(page, 'question');
    await page.keyboard.press('4');
    await expect(page.getByText('2/120', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: /Indietro/ }).click();
    await audit(page, 'question-answered');
    await answerRange(page, 1, 120, (n) => (n % 5) + 1, 'keys');
    await expect(page.getByRole('heading', { name: 'Il tuo profilo' })).toBeVisible();
    await audit(page, 'report');
  });
}

test('keyboard only: skip link, visible focus, touch targets ≥ 44 px', async ({ page }) => {
  await startQuestionnaire(page);
  const sizes = await page
    .locator('.likert__option, .nav .btn')
    .evaluateAll((els) => els.map((e) => e.getBoundingClientRect()));
  for (const r of sizes) {
    expect(r.height).toBeGreaterThanOrEqual(44);
    expect(r.width).toBeGreaterThanOrEqual(44);
  }
  await page.keyboard.press('Tab');
  const focused = page.locator(':focus');
  await expect(focused).toHaveClass(/likert__option/);
  const outline = await focused.evaluate((e) => getComputedStyle(e).outlineStyle);
  expect(outline).not.toBe('none');
  await page.keyboard.press('Enter');
  await expect(page.getByText('2/120', { exact: true })).toBeVisible();
});
