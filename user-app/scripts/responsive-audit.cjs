const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const viewports = [
  { width: 360, height: 800, name: '360' },
  { width: 768, height: 1024, name: '768' },
  { width: 1280, height: 800, name: '1280' },
];

const sections = [
  'home',
  'resume-builder',
  'resume-screener',
  'ai-interview',
  'generate-questions'
];

(async () => {
  const baseUrl = 'http://localhost:3000';
  const outDir = path.resolve(__dirname, '../../responsive-report');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch({ channel: 'chrome' });
  const auditResults = [];

  for (const vp of viewports) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 1
    });

    const page = await context.newPage();

    // 1. Audit Landing Page (logged out)
    await page.goto(`${baseUrl}/landing`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    const landingScrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const landingInnerWidth = await page.evaluate(() => window.innerWidth);
    const landingOverflow = landingScrollWidth > landingInnerWidth;
    await page.screenshot({ path: path.join(outDir, `landing_${vp.name}.png`), fullPage: false });
    auditResults.push({
      route: 'landing',
      viewport: vp.name,
      scrollWidth: landingScrollWidth,
      innerWidth: landingInnerWidth,
      overflow: landingOverflow
    });

    // 2. Set mock auth to audit AppLayout and all internal modules
    await page.addInitScript(() => {
      localStorage.setItem('navai_user', JSON.stringify({
        id: 'test-user-id',
        email: 'test@navai.io',
        name: 'Demo Candidate',
        role: 'Job Seeker',
        onboarding_completed: true,
        onboardingCompleted: true
      }));
      localStorage.setItem('navai_access_token', 'mock-valid-token');
      sessionStorage.setItem('navai_skip_onboarding', 'true');
    });

    for (const section of sections) {
      await page.addInitScript((sec) => {
        sessionStorage.setItem('navai_active_section', sec);
      }, section);

      await page.goto(`${baseUrl}/app`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(1200);

      const metrics = await page.evaluate(() => {
        const doc = document.documentElement;
        const body = document.body;
        const scrollWidth = Math.max(doc.scrollWidth, body.scrollWidth);
        const innerWidth = window.innerWidth;
        return {
          scrollWidth,
          innerWidth,
          overflow: scrollWidth > innerWidth,
          delta: scrollWidth - innerWidth
        };
      });

      const shotPath = path.join(outDir, `${section}_${vp.name}.png`);
      await page.screenshot({ path: shotPath, fullPage: false });

      auditResults.push({
        route: section,
        viewport: vp.name,
        ...metrics
      });
    }

    await context.close();
  }

  await browser.close();

  fs.writeFileSync(path.join(outDir, 'audit-results.json'), JSON.stringify(auditResults, null, 2));
  console.log('AUDIT COMPLETED. Results:');
  console.table(auditResults);
})();
