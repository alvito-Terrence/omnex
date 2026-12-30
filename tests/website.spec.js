const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');

const report = [];
const outputDir = path.join(process.cwd(), 'test-results', 'screenshots');

test.beforeEach(async ({ page }) => {
  fs.mkdirSync(outputDir, { recursive: true });
});

test('homepage renders, navigation works, and screenshot is captured', async ({ page }, testInfo) => {
  const consoleErrors = [];
  const failedRequests = [];
  page.on('pageerror', error => consoleErrors.push(error.message));
  page.on('requestfailed', request => failedRequests.push({
    url: request.url(), error: request.failure()?.errorText || 'request failed'
  }));

  const response = await page.goto('/', { waitUntil: 'networkidle' });
  expect(response, 'The homepage should return a response').not.toBeNull();
  expect(response.status(), 'The homepage should return HTTP 200').toBeLessThan(400);

  await expect(page).toHaveTitle(/OMNEX/i);
  await expect(page.locator('h1').first()).toBeVisible();

  const screenshotName = testInfo.project.name + '-homepage.png';
  await page.screenshot({
    path: path.join(outputDir, screenshotName),
    fullPage: true,
    animations: 'disabled'
  });

  const anchorResults = await page.locator('a[href^="#"]').evaluateAll(links =>
    links.map(link => {
      const href = link.getAttribute('href');
      return { label: (link.textContent || '').trim(), href,
        targetExists: href === '#' || !!document.querySelector(href) };
    })
  );
  const brokenAnchors = anchorResults.filter(item => !item.targetExists);
  expect(brokenAnchors, 'All in-page navigation links should point to existing sections').toEqual([]);

  if (testInfo.project.name.startsWith('mobile')) {
    const menu = page.locator('.menu-toggle');
    await expect(menu).toBeVisible();
    await menu.click();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('.nav')).toHaveClass(/open/);
    await page.locator('.nav a[href^="#"]').first().click();
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
  }

  report.push({
    project: testInfo.project.name,
    url: page.url(),
    httpStatus: response.status(),
    title: await page.title(),
    screenshot: screenshotName,
    anchorCount: anchorResults.length,
    brokenAnchors,
    consoleErrors,
    failedRequests,
    result: consoleErrors.length === 0 ? 'passed' : 'passed-with-console-errors'
  });

  expect(consoleErrors, 'No uncaught browser JavaScript errors').toEqual([]);
});

test.afterAll(() => {
  fs.mkdirSync(path.join(process.cwd(), 'test-results'), { recursive: true });
  fs.writeFileSync(
    path.join(process.cwd(), 'test-results', 'qa-summary-' + testInfo.project.name + '.json'),
    JSON.stringify({ generatedAt: new Date().toISOString(), checks: report }, null, 2)
  );
});
