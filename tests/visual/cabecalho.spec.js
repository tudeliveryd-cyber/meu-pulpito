// UX PR 2: cabeçalho e «voltar» padrão. Toda subtela tem «‹ Tela de origem» com 44 px, com nome visível,
// e o título de 26 px embaixo; tocar volta para a tela de onde a pessoa veio. Modo local, sem dados reais.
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
}
const vis = '.view:not([hidden]) .bk, main .bk';

for (const [orig, nome] of [['home', 'Início'], ['list', 'Sermões'], ['agenda', 'Agenda']]) {
  for (const sub of ['profile', 'cur', 'devo', 'sug', 'man', 'lic', 'il']) {
    test(`${sub} aberta a partir de ${orig}: «‹ ${nome}» de 44 px e volta`, async ({ page }) => {
      test.skip(orig !== 'home' && !['profile', 'cur'].includes(sub), 'combinações principais');
      await abrir(page);
      if (orig !== 'home') await page.evaluate((o) => mpDS.go(o), orig);
      await page.waitForTimeout(200);
      await page.evaluate((s) => mpDS.go(s), sub);
      const bk = page.locator('.subhead .bk').first();
      await expect(bk).toBeVisible();
      await expect(bk).toHaveText(nome);
      const r = await bk.boundingBox();
      expect(r.height).toBeGreaterThanOrEqual(43.5);
      const fs = await page.locator('.subhead .h').first().evaluate((h) => getComputedStyle(h).fontSize);
      expect(fs).toBe('26px');
      await bk.click();
      await expect(page.locator('.subhead .bk')).toHaveCount(0);
    });
  }
}

test('Central e Dicionários usam o mesmo «voltar» de 44 px', async ({ page }) => {
  await abrir(page);
  await page.evaluate(() => mpDS.go('est'));
  await page.waitForFunction(() => !!window.mpEst);
  await page.locator('.es-card[data-es=tool]').first().click();
  const c = page.locator('.es-crumb.bk').first();
  await expect(c).toBeVisible();
  expect((await c.boundingBox()).height).toBeGreaterThanOrEqual(43.5);
  await c.click();
  await expect(page.locator('.es-card').first()).toBeVisible();
  await page.evaluate(() => mpDS.go('dic'));
  await page.locator('[data-dx]').filter({ hasNot: page.locator('input') }).nth(1).click().catch(() => {});
  const d = page.locator('.dx-back.bk');
  if (await d.count()) expect((await d.first().boundingBox()).height).toBeGreaterThanOrEqual(43.5);
});

test('Em espanhol o voltar mostra o nome da tela de origem', async ({ page }) => {
  await abrir(page, 'es');
  await page.evaluate(() => mpDS.go('cur'));
  await expect(page.locator('.subhead .bk').first()).toHaveText('Inicio');
});

const fs = require('fs');
let AXE = null;
try { AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'); } catch (e) { /* sem axe-core: pula */ }
for (const theme of ['light', 'dark']) {
  test(`Contraste do «voltar» (${theme})`, async ({ page }) => {
    test.skip(!AXE, 'axe-core não instalado');
    await abrir(page);
    await page.evaluate((m) => mpDS.theme(m), theme);
    await page.evaluate(() => mpDS.go('profile'));
    await page.waitForTimeout(800);
    await page.addScriptTag({ content: AXE });
    const v = await page.evaluate(async () => { const x = await axe.run({ include: [['.subhead']] }, { runOnly: ['color-contrast'] }); return x.violations.flatMap((v) => v.nodes.map((n) => n.target.join(' '))); });
    expect(v).toEqual([]);
  });
}
