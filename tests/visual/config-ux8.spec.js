// UX PR 8: Configurações em grupos com nome e «×» das categorias com alvo de 44 px.
const { test, expect } = require('@playwright/test');
async function abrir(page, lang = 'pt') {
  await page.route('**/*', (r) => (r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort()));
  await page.addInitScript((lang) => {
    if (sessionStorage.getItem('mp.t.seed')) return; sessionStorage.setItem('mp.t.seed', '1');
    localStorage.setItem('pulpito.local', 'true');
    localStorage.setItem('pulpito.meta', JSON.stringify({ name: 'Pr. Teste', welcomed: 1, onb: 1 }));
    localStorage.setItem('mp.prefs', JSON.stringify({ ui: lang, theme: 'auto' }));
    localStorage.setItem('mp.tip', 'true'); localStorage.setItem('mp.tipc2', '9'); localStorage.setItem('mp.instx', '1');
  }, lang);
  await page.goto('/app/index.html');
  await page.waitForFunction(() => !!window.mpDS);
  await page.evaluate(() => mpDS.local()); await page.waitForTimeout(300);
  await page.evaluate(() => mpDS.go('profile')); await page.waitForTimeout(400);
}
test('Configurações em grupos com nome, na ordem', async ({ page }) => {
  await abrir(page);
  const h = await page.locator('.pf-h').allTextContents();
  expect(h.slice(0, 4)).toEqual(['Conta, aparência e Bíblia', 'Sermões', 'Dados e cópias', 'Segurança']);
  expect(h).toContain('Ajuda');
  expect(new Set(h).size).toBe(h.length);
  const cada = await page.evaluate(() => [...document.querySelectorAll('.pgrp')].every((g) => { let p = g.previousElementSibling; return p && (p.classList.contains('pf-h') || p.classList.contains('pgrp')); }));
  expect(cada).toBe(true);
});
test('«×» das categorias tem alvo de 44 px e continua apagando', async ({ page }) => {
  await abrir(page);
  const x = page.locator('.catlist .tag button').first();
  const h = await x.evaluate((b) => parseFloat(getComputedStyle(b, '::after').height));
  expect(h).toBeGreaterThanOrEqual(44);
  const n = await page.locator('.catlist .tag').count();
  await x.click();
  await expect(page.locator('.catlist .tag')).toHaveCount(n - 1);
});
test('Grupos em espanhol', async ({ page }) => {
  await abrir(page, 'es');
  await expect(page.locator('.pf-h').first()).toHaveText('Cuenta, apariencia y Biblia');
});
