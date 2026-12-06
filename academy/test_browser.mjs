import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

function startAcademyServer() {
  return new Promise((resolve, reject) => {
    const proc = spawn(process.execPath, ['academy/server.mjs', '--port', '0'], {
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '';
    const timer = setTimeout(() => {
      proc.kill('SIGKILL');
      reject(new Error('Timed out waiting for Academy server to print ACADEMY_URL'));
    }, 8000);

    proc.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
      const match = stdout.match(/ACADEMY_URL=(http:\/\/127\.0\.0\.1:\d+)/);
      if (match) {
        clearTimeout(timer);
        resolve({ proc, url: match[1] });
      }
    });
    proc.stderr.on('data', (chunk) => {
      process.stderr.write(chunk);
    });
    proc.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Academy server exited early with code ${code}`));
    });
  });
}

async function run() {
  const { proc, url } = await startAcademyServer();
  let browser;
  try {
    const healthRes = await fetch(`${url}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.ok, true);
    assert.equal(health.gameAnythingAvailable, true);
    assert.equal(health.katexAvailable, true);

    browser = await chromium.launch({
      channel: process.env.GA_CHROMIUM_CHANNEL || 'chrome',
      headless: true,
    });

    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    const pageErrors = [];
    const consoleErrors = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto(url, { waitUntil: 'networkidle' });

    // 1. Verify KaTeX rendered equations
    const katexCount = await page.locator('.katex').count();
    assert.ok(katexCount >= 10, `Expected >= 10 KaTeX equations, found ${katexCount}`);

    // 2. Verify Diagram 1 (COM lever) math & interactivity
    const comText = await page.locator('#com-readout').textContent();
    assert.equal(comText.trim(), '-1.00 Å');

    await page.locator('[data-preset="equal"]').click();
    const equalCom = await page.locator('#com-readout').textContent();
    assert.equal(equalCom.trim(), '+0.00 Å');

    // 3. Verify Diagram 2 (Lab vs COM frame) invariance
    const vRelBefore = await page.locator('#vrel-readout').textContent();
    await page.locator('#sl-drift').fill('0.07');
    await page.locator('#sl-drift').dispatchEvent('input');
    const vRelAfter = await page.locator('#vrel-readout').textContent();
    assert.equal(vRelBefore, vRelAfter);

    // 4. Verify Prediction persistence & progress update
    await page.locator('#pred-1-input').fill('R_COM is -1.00 Å; He shifts R_COM by 4/44 Å per Å.');
    await page.locator('[data-save-pred="pred-1"]').click();
    await page.reload({ waitUntil: 'networkidle' });
    const savedPred = await page.locator('#pred-1-input').inputValue();
    assert.ok(savedPred.includes('-1.00 Å'), 'Prediction did not persist across reload');
    const pctText = await page.locator('#progress-pct').textContent();
    assert.notEqual(pctText.trim(), '0%');

    // 5. Verify curriculum sidebar Mastery Gate on Lesson 02
    await page.locator('.lesson-btn[data-lesson-id="02"]').click();
    await page.locator('.locked-panel').waitFor({ state: 'visible' });
    await page.locator('#return-lesson-01').click();
    await page.locator('#sec-lab').waitFor({ state: 'visible' });

    // 6. Verify embedded Game-Anything iframe works and steps deterministically
    await page.locator('#ga-lab-frame').scrollIntoViewIfNeeded();
    const frame = page.frameLocator('#ga-lab-frame');
    await frame.locator('[data-ga-action="vx-dec-5"]').waitFor({ state: 'visible' });
    const frameHandle = await page.locator('#ga-lab-frame').elementHandle();
    const contentFrame = await frameHandle.contentFrame();
    const statusBefore = await contentFrame.evaluate(() => window.__GA__.status());
    assert.equal(statusBefore, 'playing');
    const movesBefore = await contentFrame.evaluate(() => window.__GA__.state().movesLeft);

    await frame.locator('[data-ga-action="vx-dec-5"]').click();
    const movesAfter = await contentFrame.evaluate(() => window.__GA__.state().movesLeft);
    assert.equal(movesAfter, movesBefore - 1);

    // Switch to Tier 2 in the Academy toolbar and verify iframe updates
    await page.locator('#lab-tier').selectOption('2');
    await page.waitForTimeout(400);
    await frame.locator('[data-ga-action="x-dec"]').waitFor({ state: 'visible' });

    // 7. Mobile viewport sanity check (no horizontal overflow errors)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(200);

    assert.deepEqual(pageErrors, [], `Unexpected page errors: ${pageErrors.join('; ')}`);
    assert.deepEqual(consoleErrors, [], `Unexpected console errors: ${consoleErrors.join('; ')}`);

    console.log(
      `ACADEMY_E2E_PASS: katex=${katexCount}, com_lever=ok, frame_invariance=ok, persistence=ok, mastery_gate=ok, ga_iframe=ok, errors=0`,
    );
  } finally {
    if (browser) await browser.close();
    proc.kill('SIGTERM');
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
