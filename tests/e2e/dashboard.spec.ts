import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test('shows financial summary and switches between month and year', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Financial overview' })).toBeVisible();
  await expect(page.locator('#periodLabel')).toHaveText('June 2025');
  await expect(page.locator('#incomeValue')).toContainText('4,820');
  await page.getByRole('button', { name: 'Year', exact: true }).click();
  await expect(page.locator('#periodLabel')).toHaveText('2025');
  await expect(page.locator('#periodHint')).toHaveText('Compared to 2024');
  await expect(page.locator('.chart-wrap svg')).toBeVisible();
});

test('moves to the previous month and updates comparison label', async ({ page }) => {
  await page.getByRole('button', { name: 'Previous period' }).click();
  await expect(page.locator('#periodLabel')).toHaveText('May 2025');
  await expect(page.locator('#periodHint')).toHaveText('Compared to April 2025');
});

test('adds an expense and keeps it after reload', async ({ page }) => {
  await page.getByRole('button', { name: /Add entry/ }).click();
  await page.getByLabel('Entry name').fill('Test groceries');
  await page.getByLabel('Type').selectOption('expense');
  await page.getByLabel('Amount (€)').fill('42.50');
  await page.locator('select[name="category"]').selectOption('Food & dining');
  await page.getByLabel('Subcategory').fill('Groceries');
  await page.getByLabel('Date').fill('2025-06-20');
  await page.getByRole('button', { name: /Save entry/ }).click();
  await expect(page.getByText('Test groceries')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Test groceries')).toBeVisible();
  await expect(page.getByText('Food & dining · Groceries')).toBeVisible();
});

test('displays an empty period without throwing away saved data', async ({ page }) => {
  await page.getByRole('button', { name: 'Next period' }).click();
  await expect(page.locator('#periodLabel')).toHaveText('July 2025');
  await expect(page.getByText('No entries for this period yet. Add one to get started.')).toBeVisible();
  await page.getByRole('button', { name: 'Previous period' }).click();
  await expect(page.locator('#periodLabel')).toHaveText('June 2025');
  await expect(page.locator('#incomeValue')).toContainText('4,820');
});

test('switches language and remembers Portuguese after reload', async ({ page }) => {
  const language = page.getByLabel('Language');
  await expect(language).toHaveValue('en-EN');
  await language.selectOption('pt-PT');
  await expect(page.getByRole('heading', { name: 'Visão financeira' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Transações' })).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Idioma')).toHaveValue('pt-PT');
  await expect(page.locator('#periodHint')).toHaveText('Comparado com maio 2025');
});
