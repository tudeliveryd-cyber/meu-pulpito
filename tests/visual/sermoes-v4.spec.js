// Sermões v4: lista agrupada por mês, busca + ordenar numa linha, e todas as ações antigas respondendo.
// Modo local: nada toca o Firebase nem dados reais.
const { test, expect } = require('@playwright/test');

const DEZ = new Date(2026, 11, 10).getTime(), NOV = new Date(2026, 10, 5).getTime();
const S = (id, title, upd, extra) => Object.assign({ id, lang: 'pt', category: '', fav: false, created: upd, updated: upd, log: [], v: 2,
  html: `<h1>${title}</h1><blockquote data-ref="Salmos 23:1-6"></blockquote><h2>Introdução</h2><p>${'Texto do ponto. '.repeat(20)}</p>` }, extra || {});
const BASE = [S('a', 'A graça que nos alcança no meio do deserto e nos conduz à terra prometida', DEZ, { fav: true }),
  S('b', 'Amor que não falha', DEZ - 864e5, { log: [{ d: 1 }], category: 'Santa Ceia' }), S('c', 'Mateus e o chamado', NOV, { serie: { n: 'Evangelhos', p: 1 } })];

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
  await page.evaluate(() => mpDS.go('list'));
  await page.waitForTimeout(250);
}
const estado = (page) => page.evaluate(() => {
  const v = document.querySelector('.view');
  return [v && v.dataset.tab, !!document.querySelector('.ov'), !!document.querySelector('#ed'), !!document.querySelector('.pg'),
    document.documentElement.className, v && v.innerHTML.length, localStorage.getItem('pulpito.v1').length].join('|');
});

test('Sermões v4: lista agrupada por mês e por título num grupo só', async ({ page }) => {
  await abrir(page);
  await expect(page.locator('.l-mh')).toHaveText(['Dezembro de 2026', 'Novembro de 2026']);
  await expect(page.locator('.l-mon').first().locator('.sm-card')).toHaveCount(2);
  await page.locator('.l-sort select').selectOption('title');
  await expect(page.locator('.l-mh')).toHaveCount(0);
  await expect(page.locator('.l-grp .sm-card')).toHaveCount(3);
  await expect(page.locator('.l-sort')).toHaveClass(/on/);
  await page.locator('#lq').fill('graça');
  await expect(page.locator('.sm-card')).toHaveCount(1);
});

test('Sermões v4: título longo em até 2 linhas e alvos de toque de 44 px', async ({ page }) => {
  await abrir(page);
  const ti = page.locator('.sm-card .ti').first();
  const m = await ti.evaluate((el) => ({ h: el.getBoundingClientRect().height, lh: parseFloat(getComputedStyle(el).lineHeight) }));
  expect(m.h).toBeLessThanOrEqual(m.lh * 2 + 2);
  for (const b of await page.locator('.sm-card .top .iconbtn, .l-sort').all()) {
    const r = await b.boundingBox(); expect(r.width).toBeGreaterThanOrEqual(44); expect(r.height).toBeGreaterThanOrEqual(44);
  }
});

test('Sermões v4: todas as ações da tela continuam respondendo', async ({ page }) => {
  test.setTimeout(240000);
  const erros = []; page.on('pageerror', (e) => erros.push(e.message));
  await abrir(page);
  const sel = '.view[data-tab=list] [data-act]';
  const n = await page.locator(sel).count();
  expect(n).toBeGreaterThan(15);
  const semEfeito = [];
  for (let i = 0; i < n; i++) {
    await page.evaluate(() => sessionStorage.removeItem('mp.t.seed'));
    await page.reload(); await page.waitForFunction(() => !!window.mpDS);
    await page.evaluate(() => mpDS.local()); await page.waitForTimeout(200);
    await page.evaluate(() => mpDS.go('list')); await page.waitForTimeout(200);
    const el = page.locator(sel).nth(i);
    if (!(await el.count()) || !(await el.isVisible())) continue;
    const act = await el.getAttribute('data-act');
    const ativo = (await el.getAttribute('aria-pressed')) === 'true';
    const antes = await estado(page);
    await el.scrollIntoViewIfNeeded(); await el.click();
    let depois = antes;
    for (let k = 0; k < 15 && depois === antes; k++) { await page.waitForTimeout(200); depois = await estado(page); }
    if (antes === depois && !ativo) semEfeito.push(act);
  }
  expect(semEfeito, 'ações sem efeito: ' + semEfeito.join(', ')).toEqual([]);
  expect(erros).toEqual([]);
});
