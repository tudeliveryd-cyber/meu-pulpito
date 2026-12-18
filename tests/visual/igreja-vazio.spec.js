// UX PR 9: Minha Igreja sem conta ou sem plano: estado vazio padrão com 3 benefícios, «Ver tudo», exemplo e próximo passo.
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
  await page.evaluate(() => mpDS.go('igr')); await page.waitForTimeout(1200);
}
test('Sem conta: 3 benefícios, «Ver tudo», Entrar, Conhecer o plano e exemplo', async ({ page }) => {
  await abrir(page);
  const L = page.locator('.ig-lock');
  await expect(L.locator(':scope > .pl-f li')).toHaveCount(3);
  await expect(L.locator('.ig-more li')).toHaveCount(8);
  await L.locator('.ig-more summary').click();
  await expect(L.locator('.ig-more li').first()).toBeVisible();
  await expect(L.locator('[data-act=toLogin]')).toBeVisible();
  await expect(L.locator('[data-ig=plans]')).toBeVisible();
  await expect(page.locator('.ig-demo .ig-row')).toHaveCount(6);
  await L.locator('[data-ig=demo]').click();
  await expect(page.locator('#igDemo')).toBeInViewport();
  await L.locator('[data-ig=plans]').click();
  await expect(page.locator('.sheet')).toBeVisible();
});
test('Em espanhol', async ({ page }) => {
  await abrir(page, 'es');
  await expect(page.locator('.ig-see')).toHaveText('Ver ejemplo');
});
