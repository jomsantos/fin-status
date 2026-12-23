import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test('shows monthly category values and navigates between months', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Monthly values' })).toBeVisible();
  await expect(page.locator('#periodLabel')).toHaveText(/\w+ \d{4}/);
  await expect(page.locator('#portfolioValue')).toHaveText('—');
  await expect(page.getByRole('heading', { name: 'Categories' })).toBeVisible();
  await expect(page.getByText('No categories yet. Add a category to begin.')).toBeVisible();
  await page.getByRole('button', { name: 'Previous period' }).click();
  await expect(page.locator('#periodLabel')).not.toHaveText('');
});

test('records several category values for a month and reloads them', async ({ page }) => {
  await page.getByRole('button', { name: 'Manage categories' }).click();
  await page.getByRole('button', { name: 'Add category' }).click();
  await page.getByLabel('Category name').fill('Savings');
  await page.getByRole('button', { name: 'Save category' }).click();
  await page.getByRole('button', { name: 'Add category' }).click();
  await page.getByLabel('Category name').fill('Cash');
  await page.getByRole('button', { name: 'Save category' }).click();
  await page.getByRole('button', { name: 'Monthly values' }).click();
  await page.getByRole('button', { name: 'Record values' }).click();
  await page.getByLabel('Savings').fill('8000');
  await page.getByLabel('Cash').fill('2000');
  await page.getByRole('button', { name: 'Save value' }).click();
  await expect(page.locator('.account-balance-row').filter({ hasText: 'Cash' })).toContainText('€2,000.00');
  await expect(page.locator('.account-balance-row').filter({ hasText: 'Savings' })).toContainText('€8,000.00');
  await page.reload();
  await expect(page.locator('.account-balance-row').filter({ hasText: 'Savings' })).toContainText('€8,000.00');
});

test('adds a nested category', async ({ page }) => {
  await page.getByRole('button', { name: 'Manage categories' }).click();
  await page.getByRole('button', { name: 'Add category' }).click();
  await page.getByLabel('Category name').fill('Savings');
  await page.getByRole('button', { name: 'Save category' }).click();
  await page.getByRole('button', { name: 'Add category' }).click();
  await page.getByLabel('Category name').fill('Long term savings');
  await page.getByLabel('Parent category').selectOption({ label: 'Savings' });
  await page.getByRole('button', { name: 'Save category' }).click();
  await expect(page.locator('.category-manager-children').getByText('Long term savings')).toBeVisible();
});

test('renames a category and keeps its saved value after reload', async ({ page }) => {
  await page.getByRole('button', { name: 'Manage categories' }).click();
  await page.getByRole('button', { name: 'Add category' }).click();
  await page.getByLabel('Category name').fill('Emergency fund');
  await page.getByRole('button', { name: 'Save category' }).click();
  await page.getByRole('button', { name: 'Monthly values' }).click();
  await page.getByRole('button', { name: 'Record values' }).click();
  await page.getByLabel('Emergency fund').fill('450');
  await page.getByRole('button', { name: 'Save value' }).click();
  await page.getByRole('button', { name: 'Manage categories' }).click();
  await page.getByRole('button', { name: 'Rename' }).click();
  await page.getByLabel('Category name').fill('Emergency savings');
  await page.getByRole('button', { name: 'Save name' }).click();
  await page.getByRole('button', { name: 'Monthly values' }).click();
  await expect(page.locator('.account-balance-row').filter({ hasText: 'Emergency savings' })).toContainText('€450.00');
  await page.reload();
  await expect(page.locator('.account-balance-row').filter({ hasText: 'Emergency savings' })).toContainText('€450.00');
});

test('deletes a category from future tracking while keeping its captured history', async ({ page }) => {
  await page.getByRole('button', { name: 'Manage categories' }).click();
  await page.getByRole('button', { name: 'Add category' }).click();
  await page.getByLabel('Category name').fill('Old savings');
  await page.getByRole('button', { name: 'Save category' }).click();

  await page.getByRole('button', { name: 'Monthly values' }).click();
  await page.getByRole('button', { name: 'Record values' }).click();
  const previousMonth = await page.evaluate(() => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - 1);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  });
  await page.getByLabel('Month', { exact: true }).fill(previousMonth);
  await page.getByLabel('Old savings').fill('321');
  await page.getByRole('button', { name: 'Save value' }).click();
  await page.getByRole('button', { name: 'Previous period' }).click();
  await expect(page.locator('.account-balance-row').filter({ hasText: 'Old savings' })).toContainText('€321.00');
  await page.getByRole('button', { name: 'Next period' }).click();

  await page.getByRole('button', { name: 'Manage categories' }).click();
  const category = page.locator('.category-manager-row').filter({ hasText: 'Old savings' });
  await category.getByRole('button', { name: 'Delete' }).click();
  await expect(category).toContainText('Deleted · history kept');
  await page.reload();
  await page.getByRole('button', { name: 'Monthly values' }).click();
  await page.getByRole('button', { name: 'Previous period' }).click();
  await expect(page.locator('.account-balance-row').filter({ hasText: 'Old savings' })).toContainText('€321.00');

  await page.getByRole('button', { name: 'Manage categories' }).click();
  await page
    .locator('.category-manager-row')
    .filter({ hasText: 'Old savings' })
    .getByRole('button', { name: 'Restore' })
    .click();
  await expect(page.locator('.category-manager-row').filter({ hasText: 'Old savings' })).not.toContainText(
    'Deleted · history kept',
  );
});

test('colors positive and negative changes in opposite directions', async ({ page }) => {
  await page.getByRole('button', { name: 'Manage categories' }).click();
  for (const name of ['Up', 'Down']) {
    await page.getByRole('button', { name: 'Add category' }).click();
    await page.getByLabel('Category name').fill(name);
    await page.getByRole('button', { name: 'Save category' }).click();
  }
  await page.getByRole('button', { name: 'Monthly values' }).click();
  const months = await page.evaluate(() => {
    const current = new Date();
    const previous = new Date(current.getFullYear(), current.getMonth() - 1, 1);
    const toMonth = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    return { current: toMonth(current), previous: toMonth(previous) };
  });
  await page.getByRole('button', { name: 'Record values' }).click();
  await page.getByLabel('Month', { exact: true }).fill(months.previous);
  await page.getByLabel('Up').fill('100');
  await page.getByLabel('Down').fill('500');
  await page.getByRole('button', { name: 'Save value' }).click();
  await page.getByRole('button', { name: 'Record values' }).click();
  await page.getByLabel('Month', { exact: true }).fill(months.current);
  await page.getByLabel('Up').fill('120');
  await page.getByLabel('Down').fill('400');
  await page.getByRole('button', { name: 'Save value' }).click();

  await expect(page.locator('.account-balance-row').filter({ hasText: 'Up' }).locator('.change-indicator')).toHaveClass(
    /change-positive/,
  );
  await expect(
    page.locator('.account-balance-row').filter({ hasText: 'Down' }).locator('.change-indicator'),
  ).toHaveClass(/change-negative/);
  await expect(page.locator('#portfolioChange')).toHaveClass(/change-negative/);
});

test('remembers the selected language after reload', async ({ page }) => {
  await page.getByLabel('Language').selectOption('pt-PT');
  await expect(page.getByRole('heading', { name: 'Valores mensais' })).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Idioma')).toHaveValue('pt-PT');
});
