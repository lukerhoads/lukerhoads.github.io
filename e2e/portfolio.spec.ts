import { expect, test } from '@playwright/test';

test.describe('Portfolio & Blog E2E', () => {
  test('homepage has white background, intro card, unified blog list, filters, and cursor choreography', async ({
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

    // Precision cursor morphs when hovering links and post rows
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

    // Category filter buttons
    const allRows = page.locator('[data-post-row]');
    await expect(allRows).toHaveCount(7);

    await page.locator('[data-filter-btn="MechE"]').click();
    await expect(page.locator('[data-post-row]:visible')).toHaveCount(4);

    await page.locator('[data-filter-btn="AI"]').click();
    await expect(page.locator('[data-post-row]:visible')).toHaveCount(2);

    await page.locator('[data-filter-btn="all"]').click();
    await expect(page.locator('[data-post-row]:visible')).toHaveCount(7);

    // Keyboard shortcut '2' switches to MechE filter
    await page.keyboard.press('2');
    await expect(page.locator('[data-post-row]:visible')).toHaveCount(4);

    // Migrated portrait image loads cleanly
    const portraitLoaded = await page
      .locator('[data-testid="intro-card"] img')
      .evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0);
    expect(portraitLoaded).toBe(true);

    expect(errors).toEqual([]);
  });

  test('migrated MechE post renders real images and role metadata', async ({ page }) => {
    await page.goto('/posts/fsae-drivetrain/');
    await expect(page.locator('article h1')).toContainText('FSAE Drivetrain');
    await expect(page.locator('article')).toContainText('Drivetrain Lead');
    const coverLoaded = await page
      .locator('.prose-editorial figure img')
      .first()
      .evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0);
    expect(coverLoaded).toBe(true);
  });

  test('article page renders KaTeX, Shiki code copy, lightbox zoom, and RSS feed', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');
    await page.locator('[data-post-row] a', { hasText: 'Post Authoring Guide' }).click();

    await expect(page.locator('article h1')).toContainText('Post Authoring Guide');

    // KaTeX equations rendered
    await expect(page.locator('.katex').first()).toBeVisible();

    // Code frame copy button works
    const copyBtn = page.locator('.code-frame button').first();
    await expect(copyBtn).toHaveText('Copy');
    await copyBtn.click();
    await expect(copyBtn).toHaveText('Copied');

    // Figure click-to-zoom lightbox + Esc close
    const fig = page.locator('.prose-editorial figure').first();
    await fig.click();
    await expect(page.locator('#pc-lightbox')).toHaveClass(/is-open/);
    await page.keyboard.press('Escape');
    await expect(page.locator('#pc-lightbox')).not.toHaveClass(/is-open/);

    // RSS feed returns valid XML with post entries
    const rssResp = await page.request.get('/rss.xml');
    expect(rssResp.status()).toBe(200);
    const rssText = await rssResp.text();
    expect(rssText).toContain('<rss');
    expect(rssText).toContain('Invariant B-Rep Diffing for Grading AI CAD Agents');

    expect(errors).toEqual([]);
  });
});
