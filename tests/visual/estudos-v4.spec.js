// Estudos v4: leitura atual no painel, áreas em blocos, ferramentas e dicionários em lista agrupada; todas as ações respondendo.
// Modo local: nada toca o Firebase nem dados reais.
const { test, expect } = require('@playwright/test');

const DEZ = new Date(2026, 11, 10).getTime(), NOV = new Date(2026, 10, 5).getTime();
const S = (id, title, upd, extra) => Object.assign({ id, lang: 'pt', category: '', fav: false, created: upd, updated: upd, log: [], v: 2,
  html: `<h1>${title}</h1><blockquote data-ref="Salmos 23:1-6"></blockquote><h2>Introdução</h2><p>${'Texto do ponto. '.repeat(20)}</p>` }, extra || {});
const BASE = [S('a', 'A graça que nos alcança no meio do deserto e nos conduz à terra prometida', DEZ, { fav: true }),
  S('b', 'Amor que não falha', DEZ - 864e5, { log: [{ d: 1 }], category: 'Santa Ceia' }), S('c', 'Mateus e o chamado', NOV, { serie: { n: 'Evangelhos', p: 1 } })];

let TAB = 'est';
async function abrir(page) {
  await page.route('**/*', (r) => (r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort()));
  await page.addInitScript((sermons) => {
    if (sessionStorage.getItem('mp.t.seed')) return; sessionStorage.setItem('mp.t.seed', '1');
    localStorage.setItem('pulpito.local', 'true');
    localStorage.setItem('pulpito.v1', JSON.stringify(sermons));
    localStorage.setItem('pulpito.agenda', '[]');
    localStorage.setItem('pulpito.meta', JSON.stringify({ name: 'Pr. Teste', welcomed: 1, onb: 1 }));
    localStorage.setItem('mp.prefs', JSON.stringify({ ui: 'pt', theme: 'auto' }));
    localStorage.setItem('mp.tip', 'true'); localStorage.setItem('mp.tipc2', '9'); localStorage.setItem('mp.instx', '1');
  }, BASE);
  await page.goto('/app/index.html');
  await page.waitForFunction(() => !!window.mpDS);
  await page.evaluate(() => { mpDS.local(); });
  await page.waitForTimeout(250);
  await page.evaluate((t) => mpDS.go(t), TAB);
  await page.waitForTimeout(250);
}
const estado = (page) => page.evaluate(() => {
  const v = document.querySelector('.view');
  return [v && v.dataset.tab, !!document.querySelector('.ov'), !!document.querySelector('#ed'), !!document.querySelector('.pg'),
    document.documentElement.className, v && v.innerHTML.length, localStorage.getItem('pulpito.v1').length].join('|');
});

test('Estudos v4: painel de leitura, áreas 2×2 e lista de ferramentas', async ({ page }, info) => {
  await abrir(page);
  await expect(page.locator('.nextp.es-reading')).toBeVisible();
  const bg = await page.locator('.nextp.es-reading').evaluate((el) => getComputedStyle(el).backgroundImage);
  expect(bg).toContain('gradient');
  const cards = page.locator('.es-grid:not(.es-grid-s) .es-card');
  await expect(cards).toHaveCount(4);
  if (!info.project.name.startsWith('desktop')) {
    const [a, b] = [await cards.nth(0).boundingBox(), await cards.nth(1).boundingBox()];
    expect(Math.abs(a.y - b.y)).toBeLessThan(2); // lado a lado
  }
  await expect(page.locator('.es-grid-s .es-card')).toHaveCount(5);
  for (const c of await page.locator('.es-card').all()) { const r = await c.boundingBox(); expect(r.height).toBeGreaterThanOrEqual(44); }
});

for (const tab of ['est', 'dic']) {
  test(`Estudos v4: todas as ações da tela ${tab} continuam respondendo`, async ({ page }) => {
    test.setTimeout(240000); TAB = tab;
    const erros = []; page.on('pageerror', (e) => erros.push(e.message));
    await abrir(page);
    const sel = ['data-es', 'data-act', 'data-dx'].map((a) => `.view[data-tab=${tab}] [${a}]:not(form)`).join(', ');
    const n = await page.locator(sel).count();
    expect(n).toBeGreaterThan(5);
    const semEfeito = [];
    for (let i = 0; i < n; i++) {
      await page.evaluate(() => sessionStorage.removeItem('mp.t.seed'));
      await page.reload(); await page.waitForFunction(() => !!window.mpDS);
      await page.evaluate(() => mpDS.local()); await page.waitForTimeout(200);
      await page.evaluate((t) => mpDS.go(t), tab); await page.waitForTimeout(300);
      const el = page.locator(sel).nth(i);
      if (!(await el.count()) || !(await el.isVisible())) continue;
      const act = (await el.getAttribute('data-es')) || (await el.getAttribute('data-act')) || (await el.getAttribute('data-dx'));
      const antes = await estado(page);
      await el.scrollIntoViewIfNeeded(); await el.click();
      let depois = antes;
      for (let k = 0; k < 15 && depois === antes; k++) { await page.waitForTimeout(200); depois = await estado(page); }
      if (antes === depois) semEfeito.push(act);
    }
    expect(semEfeito, 'ações sem efeito: ' + semEfeito.join(', ')).toEqual([]);
    expect(erros).toEqual([]);
  });
}
