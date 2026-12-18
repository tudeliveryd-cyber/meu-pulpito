// UX PR 5: Sermões. Lista compacta (trecho só com busca), categoria numa folha, nomes únicos «Sermões» e «Notas».
const { test, expect } = require('@playwright/test');
const S = (id, t, c, u) => ({ id, html: `<h1>${t}</h1><blockquote data-ref="João 3:16"></blockquote><p>Deus amou o mundo de tal maneira que deu o seu Filho.</p>`, category: c, created: u, updated: u, v: 2, log: [] });
async function abrir(page, lang = 'pt') {
  await page.route('**/*', (r) => (r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort()));
  await page.addInitScript((lang) => {
    if (sessionStorage.getItem('mp.t.seed')) return; sessionStorage.setItem('mp.t.seed', '1');
    const S = (id, t, c, u) => ({ id, html: `<h1>${t}</h1><blockquote data-ref="João 3:16"></blockquote><p>Deus amou o mundo de tal maneira que deu o seu Filho.</p>`, category: c, created: u, updated: u, v: 2, log: [] });
    localStorage.setItem('pulpito.local', 'true');
    localStorage.setItem('pulpito.v1', JSON.stringify([S('a', 'O amor de Deus', 'Evangelismo', Date.now() - 1e6), S('b', 'A graça', 'Santa Ceia', Date.now() - 2e6), S('c', 'A fé', 'Evangelismo', Date.now() - 3e6)]));
    localStorage.setItem('pulpito.meta', JSON.stringify({ name: 'Pr. Teste', welcomed: 1, onb: 1 }));
    localStorage.setItem('mp.prefs', JSON.stringify({ ui: lang, theme: 'auto' }));
    localStorage.setItem('mp.tip', 'true'); localStorage.setItem('mp.tipc2', '9'); localStorage.setItem('mp.instx', '1');
  }, lang);
  await page.goto('/app/index.html');
  await page.waitForFunction(() => !!window.mpDS);
  await page.evaluate(() => mpDS.local()); await page.waitForTimeout(300);
  await page.evaluate(() => mpDS.go('list')); await page.waitForTimeout(300);
}

test('Título «Sermões» e segmento «Notas»', async ({ page }) => {
  await abrir(page);
  await expect(page.locator('h1.h')).toHaveText('Sermões');
  await expect(page.locator('.seg [data-m=n]')).toHaveText('Notas');
  await page.locator('.seg [data-m=n]').click();
  await expect(page.locator('h1.h')).toHaveText('Notas');
});

test('Lista compacta: sem trecho; com busca, a linha encontrada aparece', async ({ page }) => {
  await abrir(page);
  await expect(page.locator('.sm-card')).toHaveCount(3);
  await expect(page.locator('.sm-card .pv')).toHaveCount(0);
  const h = await page.locator('.sm-card').first().evaluate((e) => e.getBoundingClientRect().height);
  expect(h).toBeLessThan(140);
  await page.locator('#lq').fill('tal maneira');
  await expect(page.locator('.sm-card .hit').first()).toContainText('tal maneira');
});

test('Categoria numa folha, uma linha de filtros só', async ({ page }) => {
  await abrir(page);
  await expect(page.locator('.chips')).toHaveCount(1);
  await expect(page.locator('.chip.cat')).toHaveCount(0);
  await page.locator('[data-act=lCatSheet]').click();
  await expect(page.locator('.l-catr', { hasText: 'Santa Ceia' })).toHaveCount(1);
  await page.locator('.l-catr', { hasText: 'Evangelismo' }).click();
  await expect(page.locator('.sm-card')).toHaveCount(2);
  await expect(page.locator('[data-act=lCatSheet]')).toContainText('Evangelismo');
  await page.locator('[data-act=lCatSheet]').click();
  await page.locator('.sheet .btn.ghost[data-act=lc]').click();
  await expect(page.locator('.sm-card')).toHaveCount(3);
});

test('Em espanhol: «Sermones» e «Notas»', async ({ page }) => {
  await abrir(page, 'es');
  await expect(page.locator('h1.h')).toHaveText('Sermones');
  await expect(page.locator('.seg [data-m=n]')).toHaveText('Notas');
});
