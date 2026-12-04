import { expect, test } from '@playwright/test';

test.describe('Portfolio & Blog E2E', () => {
  test('homepage renders intro card, white background, cursor, and hides draft posts', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/');

    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bg).toBe('rgb(255, 255, 255)');

    await expect(page.locator('header nav a', { hasText: 'Projects' })).toHaveCount(0);
    await expect(page.getByTestId('intro-card')).toBeVisible();
    await expect(page.getByTestId('empty-posts-notice')).toBeVisible();
    await expect(page.locator('[data-post-row]')).toHaveCount(0);

    // Portrait loads cleanly
    const portraitLoaded = await page
      .locator('[data-testid="intro-card"] img')
      .evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0);
    expect(portraitLoaded).toBe(true);

    // Click-to-copy email & custom cursor activation
    const copyEmailBtn = page.locator('[data-copy-email]');
    await copyEmailBtn.hover();
    await expect(page.locator('#pc-cursor-ring')).toHaveClass(/is-pill/);
    await copyEmailBtn.click();
    await expect(copyEmailBtn).toContainText('Copied');

    // RSS feed is valid XML with no draft posts exposed
    const rssResp = await page.request.get('/rss.xml');
    expect(rssResp.status()).toBe(200);
    const rssText = await rssResp.text();
    expect(rssText).toContain('<rss');
    expect(rssText).not.toContain('FSAE Drivetrain');

    expect(errors).toEqual([]);
  });
});
