// PWA: depois da primeira visita, o app abre sem internet (service worker com o cache novo).
const { test, expect } = require('@playwright/test');
test.use({ serviceWorkers: 'allow' });
test('app abre sem internet depois da primeira visita', async ({ page, context, browserName }) => {
  test.skip(browserName === 'webkit', 'o WebKit do Playwright não roda service worker em modo de teste');
  await page.route('**/*', (r) => (r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort()));
  await page.addInitScript(() => { localStorage.setItem('pulpito.local', 'true'); localStorage.setItem('mp.prefs', JSON.stringify({ ui: 'pt' })); });
  await page.goto('/app/index.html');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForTimeout(1500);
  const v = await page.evaluate(() => caches.keys());
  expect(v).toContain('pulpito-v200');
  await context.setOffline(true);
  await page.reload();
  await page.waitForFunction(() => !!window.mpDS);
  await page.evaluate(() => mpDS.local());
  await expect(page.locator('#nav')).toBeVisible();
  await context.setOffline(false);
});
