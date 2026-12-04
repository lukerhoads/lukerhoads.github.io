import { expect, test } from '@playwright/test';

test.describe('Portfolio & Blog E2E', () => {
  test('homepage has white background, intro card, 4 MechE posts, no template/AI placeholders, and cursor choreography', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/');

    // Pure white background
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bg).toBe('rgb(255, 255, 255)');

    // No separate "Projects" nav link
    await expect(page.locator('header nav a', { hasText: 'Projects' })).toHaveCount(0);

    // Intro card sits above post list
    const intro = page.getByTestId('intro-card');
    const postList = page.getByTestId('post-list-section');
    await expect(intro).toBeVisible();
    await expect(postList).toBeVisible();

    const introBox = await intro.boundingBox();
    const listBox = await postList.boundingBox();
    expect(introBox).not.toBeNull();
    expect(listBox).not.toBeNull();
    expect(introBox!.y + introBox!.height).toBeLessThanOrEqual(listBox!.y + 1);

    // Precision cursor morphs when hovering post rows
    const dot = page.locator('#pc-cursor-dot');
    const ring = page.locator('#pc-cursor-ring');
    const firstPostLink = page.locator('[data-post-row] a').first();
    await firstPostLink.scrollIntoViewIfNeeded();
    await firstPostLink.hover();
    await expect(dot).toBeAttached();
    await expect(ring).toHaveClass(/is-pill/);
    await expect(page.locator('#pc-cursor-label')).toHaveText('READ ↗');

    // Click-to-copy email interaction
    const copyEmailBtn = page.locator('[data-copy-email]');
    await copyEmailBtn.click();
    await expect(copyEmailBtn).toContainText('Copied');

    // Only the 4 real MechE posts are visible; no Template or placeholder AI posts
    await expect(page.locator('[data-post-row]')).toHaveCount(4);
    await expect(page.locator('[data-post-row]', { hasText: 'Post Authoring Guide' })).toHaveCount(0);
    await expect(page.locator('[data-filter-btn="Template"]')).toHaveCount(0);

    // Migrated portrait image loads cleanly
    const portraitLoaded = await page
      .locator('[data-testid="intro-card"] img')
      .evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0);
    expect(portraitLoaded).toBe(true);

    expect(errors).toEqual([]);
  });

  test('post page renders real images, role metadata, lightbox zoom, and RSS feed', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/posts/fsae-drivetrain/');
    await expect(page.locator('article h1')).toContainText('FSAE Drivetrain');
    await expect(page.locator('article')).toContainText('Drivetrain Lead');

    const firstImg = page.locator('.prose-editorial figure img').first();
    const coverLoaded = await firstImg.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0);
    expect(coverLoaded).toBe(true);

    // Figure click-to-zoom lightbox + Esc close
    await page.locator('.prose-editorial figure').first().click();
    await expect(page.locator('#pc-lightbox')).toHaveClass(/is-open/);
    await page.keyboard.press('Escape');
    await expect(page.locator('#pc-lightbox')).not.toHaveClass(/is-open/);

    // RSS feed returns valid XML with migrated posts and excludes template draft
    const rssResp = await page.request.get('/rss.xml');
    expect(rssResp.status()).toBe(200);
    const rssText = await rssResp.text();
    expect(rssText).toContain('<rss');
    expect(rssText).toContain('FSAE Drivetrain');
    expect(rssText).not.toContain('Post Authoring Guide');

    expect(errors).toEqual([]);
  });
});
