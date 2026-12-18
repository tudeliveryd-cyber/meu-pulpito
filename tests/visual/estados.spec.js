// UX PR 3: estados padrão. Erro com «Tentar de novo» (Bíblia, bibliotecas), pílula «Sem internet» enquanto durar,
// Início sem «0 · 0 · 0» numa conta sem sermões. Modo local, sem dados reais.
const { test, expect } = require('@playwright/test');

async function abrir(page, { sermoes = [], falhar = null } = {}) {
  await page.route('**/*', (r) => {
    const u = r.request().url();
    if (falhar && u.includes(falhar)) return r.abort();
    return u.startsWith('http://127.0.0.1') ? r.continue() : r.abort();
  });
  await page.addInitScript((S) => {
    if (sessionStorage.getItem('mp.t.seed')) return; sessionStorage.setItem('mp.t.seed', '1');
    localStorage.setItem('pulpito.local', 'true');
    localStorage.setItem('pulpito.v1', JSON.stringify(S));
    localStorage.setItem('pulpito.meta', JSON.stringify({ name: 'Pr. Teste', welcomed: 1, onb: 1 }));
    localStorage.setItem('mp.prefs', JSON.stringify({ ui: 'pt', theme: 'auto' }));
    localStorage.setItem('mp.tip', 'true'); localStorage.setItem('mp.tipc2', '9'); localStorage.setItem('mp.instx', '1');
  }, sermoes);
  await page.goto('/app/index.html');
  await page.waitForFunction(() => !!window.mpDS);
  await page.evaluate(() => mpDS.local()); await page.waitForTimeout(400);
}

test('Início de conta nova não mostra «0 · 0 · 0»; com um sermão, mostra os números', async ({ page }) => {
  await abrir(page);
  await expect(page.locator('.stats')).toHaveCount(0);
  await page.evaluate(() => sessionStorage.removeItem('mp.t.seed'));
  const p2 = await page.context().newPage();
  await abrir(p2, { sermoes: [{ id: 's1', html: '<h1>Um</h1>', created: 1, updated: 1, v: 2, log: [] }] });
  await expect(p2.locator('.stats')).toHaveCount(1);
});

test('Biblioteca que não carrega mostra erro com «Tentar de novo», e tentar de novo funciona', async ({ page }) => {
  let bloquear = true;
  await abrir(page);
  await page.route('**/biblia/sugestoes.json*', (r) => (bloquear ? r.abort() : r.continue()));
  await page.evaluate(() => mpDS.go('sug'));
  const err = page.locator('.st-err');
  await expect(err).toBeVisible();
  await expect(err.locator('button')).toHaveText('Tentar de novo');
  bloquear = false;
  await err.locator('button').click();
  await expect(page.locator('.st-err')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Santa Ceia/ }).first()).toBeVisible();
});

test('Bíblia que não abre usa o mesmo componente de erro', async ({ page }) => {
  await abrir(page, { falhar: '/biblia/pt' });
  await page.evaluate(() => mpDS.go('bible'));
  await expect(page.locator('.st-err')).toBeVisible({ timeout: 15000 });
  await expect(page.locator('.st-err button')).toHaveText('Tentar de novo');
});

test('Sem internet: aviso completo, depois só a pílula enquanto durar; ao voltar, some', async ({ page, context }) => {
  await abrir(page);
  await page.clock.install();
  await context.setOffline(true);
  await page.evaluate(() => window.dispatchEvent(new Event('offline')));
  await expect(page.locator('#netBar.off')).toContainText('Sem internet.');
  await page.clock.runFor(6500);
  await expect(page.locator('#netBar.pill')).toHaveText('Sem internet');
  await page.clock.runFor(60000);
  await expect(page.locator('#netBar.pill')).toBeVisible();
  await context.setOffline(false);
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect(page.locator('#netBar.back')).toBeVisible();
  await page.clock.runFor(4000);
  await expect(page.locator('#netBar')).toHaveCount(0);
});
