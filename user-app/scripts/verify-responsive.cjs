const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const viewports = [
  { width: 320, height: 568, name: '320x568_iPhoneSE' },
  { width: 360, height: 800, name: '360x800_Android' },
  { width: 390, height: 844, name: '390x844_iPhone13' },
  { width: 430, height: 932, name: '430x932_iPhone15ProMax' },
  { width: 600, height: 960, name: '600x960_OddWidth' },
  { width: 768, height: 1024, name: '768x1024_iPadPortrait' },
  { width: 820, height: 1180, name: '820x1180_iPadAir' },
  { width: 844, height: 390, name: '844x390_MobileLandscape' },
  { width: 900, height: 600, name: '900x600_OddLandscape' },
  { width: 1024, height: 768, name: '1024x768_DesktopSmall' },
  { width: 1100, height: 800, name: '1100x800_OddLaptop' },
  { width: 1280, height: 720, name: '1280x720_HD' },
  { width: 1440, height: 900, name: '1440x900_MacBook' },
  { width: 1920, height: 1080, name: '1920x1080_FHD' },
  { width: 2560, height: 1080, name: '2560x1080_Ultrawide' },
];

const sections = [
  'home',
  'resume-builder',
  'resume-screener',
  'ai-interview',
  'generate-questions',
  'pricing',
];

(async () => {
  const baseUrl = 'http://localhost:3000';
  const outDir = path.resolve(__dirname, '../../responsive-report');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch({ channel: 'chrome' });
  const verificationResults = [];
  const consoleErrors = [];

  console.log(`Starting automated verification across ${viewports.length} viewports and ${sections.length + 1} views...`);

  for (const vp of viewports) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 1,
    });

    const page = await context.newPage();

    page.on('console', msg => {
      if (msg.type() === 'error') {
        const text = msg.text();
        // Ignore expected network warnings or asset 404s
        if (!text.includes('favicon') && !text.includes('ERR_CONNECTION_REFUSED')) {
          consoleErrors.push({ viewport: vp.name, error: text });
        }
      }
    });

    // 1. Verify Landing Page
    await page.goto(`${baseUrl}/landing`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(600);

    const landingMetrics = await page.evaluate(() => {
      const doc = document.documentElement;
      const body = document.body;
      const scrollWidth = Math.max(doc.scrollWidth, body.scrollWidth);
      const innerWidth = window.innerWidth;
      return {
        scrollWidth,
        innerWidth,
        overflow: scrollWidth > innerWidth,
        delta: scrollWidth - innerWidth,
      };
    });

    // Save sample screenshots for representative viewports (mobile, tablet, desktop, landscape, ultrawide)
    if (['360x800_Android', '768x1024_iPadPortrait', '844x390_MobileLandscape', '1280x720_HD', '1920x1080_FHD'].includes(vp.name)) {
      await page.screenshot({ path: path.join(outDir, `verified_landing_${vp.name}.png`), fullPage: false });
    }

    verificationResults.push({
      route: 'landing',
      viewport: vp.name,
      width: vp.width,
      height: vp.height,
      ...landingMetrics,
      passed: !landingMetrics.overflow,
    });

    // 2. Setup Authenticated Session for AppLayout
    await page.addInitScript(() => {
      localStorage.setItem('navai_user', JSON.stringify({
        id: 'test-user-id',
        email: 'test@navai.io',
        name: 'Demo Candidate',
        role: 'Staff Software Engineer',
        onboarding_completed: true,
        onboardingCompleted: true,
      }));
      localStorage.setItem('navai_access_token', 'mock-valid-token');
      sessionStorage.setItem('navai_skip_onboarding', 'true');
    });

    for (const section of sections) {
      await page.addInitScript((sec) => {
        sessionStorage.setItem('navai_active_section', sec);
      }, section);

      await page.goto(`${baseUrl}/app`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(700);

      const metrics = await page.evaluate(() => {
        const doc = document.documentElement;
        const body = document.body;
        const scrollWidth = Math.max(doc.scrollWidth, body.scrollWidth);
        const innerWidth = window.innerWidth;
        return {
          scrollWidth,
          innerWidth,
          overflow: scrollWidth > innerWidth,
          delta: scrollWidth - innerWidth,
        };
      });

      if (['360x800_Android', '768x1024_iPadPortrait', '844x390_MobileLandscape', '1280x720_HD', '1920x1080_FHD'].includes(vp.name)) {
        await page.screenshot({ path: path.join(outDir, `verified_${section}_${vp.name}.png`), fullPage: false });
      }

      verificationResults.push({
        route: section,
        viewport: vp.name,
        width: vp.width,
        height: vp.height,
        ...metrics,
        passed: !metrics.overflow,
      });
    }

    await context.close();
  }

  // 3. Exercise Key Interactive Flows on Mobile (360x800)
  console.log('Exercising key flows (modal open, tab toggle, drawer toggle)...');
  const flowContext = await browser.newContext({ viewport: { width: 360, height: 800 } });
  const flowPage = await flowContext.newPage();

  await flowPage.addInitScript(() => {
    localStorage.setItem('navai_user', JSON.stringify({
      id: 'test-user-id',
      email: 'test@navai.io',
      name: 'Demo Candidate',
      onboarding_completed: true,
      onboardingCompleted: true,
    }));
    localStorage.setItem('navai_access_token', 'mock-valid-token');
    sessionStorage.setItem('navai_skip_onboarding', 'true');
    sessionStorage.setItem('navai_active_section', 'resume-builder');
  });

  await flowPage.goto(`${baseUrl}/app`, { waitUntil: 'domcontentloaded' });
  await flowPage.waitForTimeout(800);

  // Switch to Preview tab on mobile
  const previewTabBtn = flowPage.locator('button:has-text("Live Preview & Export")');
  if (await previewTabBtn.isVisible()) {
    await previewTabBtn.click();
    await flowPage.waitForTimeout(500);
    await flowPage.screenshot({ path: path.join(outDir, 'flow_mobile_resume_preview_scaled.png') });
  }

  // Switch to Home and test mobile drawer toggle
  await flowPage.evaluate(() => {
    sessionStorage.setItem('navai_active_section', 'home');
  });
  await flowPage.goto(`${baseUrl}/app`, { waitUntil: 'domcontentloaded' });
  await flowPage.waitForTimeout(600);

  const menuToggle = flowPage.locator('button[aria-label="Open sidebar menu"]');
  if (await menuToggle.isVisible()) {
    await menuToggle.click();
    await flowPage.waitForTimeout(500);
    await flowPage.screenshot({ path: path.join(outDir, 'flow_mobile_drawer_open.png') });
    // Close drawer
    const closeBtn = flowPage.locator('button[aria-label="Close sidebar"]');
    if (await closeBtn.isVisible()) {
      await closeBtn.click();
      await flowPage.waitForTimeout(400);
    }
  }

  await flowContext.close();
  await browser.close();

  // Save full results
  fs.writeFileSync(path.join(outDir, 'verification-results.json'), JSON.stringify(verificationResults, null, 2));

  const totalTests = verificationResults.length;
  const passedTests = verificationResults.filter(r => r.passed).length;
  const failedTests = verificationResults.filter(r => !r.passed).length;

  console.log(`\n================ VERIFICATION SUMMARY ================`);
  console.log(`Total tests run: ${totalTests}`);
  console.log(`Passed (Zero overflow): ${passedTests}`);
  console.log(`Failed: ${failedTests}`);
  console.log(`Console errors captured: ${consoleErrors.length}`);
  console.log(`Detailed JSON saved to: responsive-report/verification-results.json`);
})();

