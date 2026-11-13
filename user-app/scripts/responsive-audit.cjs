// responsive-audit.cjs
// Capture screenshots of each main section at multiple viewports using Playwright.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

// Viewport widths (height arbitrary, will use typical aspect ratios)
const viewports = [
  { width: 360, height: 640 }, // phone portrait
  { width: 768, height: 1024 }, // tablet portrait
  { width: 1280, height: 720 }, // laptop landscape
];

// Section labels as defined in AppLayout navigation buttons
const sections = [
  'Home',
  'Resume Builder',
  'Resume Screener',
  'AI Interview',
  'Questions',
];

(async () => {
  const baseUrl = 'http://localhost:3000';
  // Ensure output directory exists
  const outDir = path.resolve(__dirname, '../responsive-report');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  for (const vp of viewports) {
    const browser = await chromium.launch();
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await context.newPage();
    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    // Iterate sections
    for (const label of sections) {
      // Click the navigation button by its visible text
      const button = await page.locator('button', { hasText: label }).first();
      await button.click();
      // Wait a short moment for content to load
      await page.waitForTimeout(500);
      const fileName = `${label.replace(/\s+/g, '-').toLowerCase()}_${vp.width}x${vp.height}.png`;
      await page.screenshot({ path: `${outDir}/${fileName}`, fullPage: true });
    }
    await browser.close();
  }
  console.log('Responsive audit screenshots saved to responsive-report');
})();
