import { expect, test } from '@playwright/test';

test.describe('Portfolio & Blog E2E', () => {
  test('experience sections stay visible and the blog excludes drafts', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', err => errors.push(err.message));
    await page.goto('/');
    await expect(page.getByTestId('intro-card').locator('img')).toHaveCount(0);
    await expect(page.getByTestId('intro-card').getByRole('link', { name: /Half Marathon: 1:18:36/ })).toBeVisible();
    await expect(page.getByTestId('intro-card').getByRole('link', { name: /8K: 27:41/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /GitHub/i })).toHaveCount(0);
    await expect(page.getByText(/windsurfing/i)).toHaveCount(0);
    await expect(page.locator('.stories details, .stories summary')).toHaveCount(0);
    await expect(page.locator('.stories h4')).toHaveText([/Drivetrain/, /Intake/, /Dyno/, /Flowbench/, /ETC/]);
    await expect(page.locator('.stories article').first().locator('.role')).toHaveCount(0);
    await expect(page.locator('.stories li p')).toHaveCount(5);
    for (const description of await page.locator('.stories li p').all()) {
      await expect(description).toBeVisible();
    }
    await page.getByRole('link', { name: 'Blog' }).click();
    await expect(page.getByRole('heading', { name: 'Blog' })).toBeVisible();
    await expect(page.getByText('FSAE Drivetrain', { exact: true })).toHaveCount(0);

    await page.getByRole('link', { name: 'Photography' }).click();
    await expect(page.getByRole('heading', { name: 'Photography' })).toBeVisible();

    // RSS feed is valid XML and excludes drafts
    const rssResp = await page.request.get('/rss.xml');
    expect(rssResp.status()).toBe(200);
    const rssText = await rssResp.text();
    expect(rssText).toContain('<rss');
    expect(rssText).not.toContain('FSAE Drivetrain');

    expect(errors).toEqual([]);
  });
});
