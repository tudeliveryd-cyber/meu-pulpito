// Agenda v4: próxima pregação no painel, eventos em lista agrupada, e todas as ações antigas respondendo.
// Modo local: nada toca o Firebase nem dados reais.
const { test, expect } = require('@playwright/test');

const DEZ = new Date(2026, 11, 10).getTime(), NOV = new Date(2026, 10, 5).getTime();
const S = (id, title, upd, extra) => Object.assign({ id, lang: 'pt', category: '', fav: false, created: upd, updated: upd, log: [], v: 2,
  html: `<h1>${title}</h1><blockquote data-ref="Salmos 23:1-6"></blockquote><h2>Introdução</h2><p>${'Texto do ponto. '.repeat(20)}</p>` }, extra || {});
const dia = (n) => new Date(Date.now() + 864e5 * n).toISOString().slice(0, 10);
const AG = [{ id: 'e1', date: dia(2), time: '19:00', place: 'sede', type: 'Culto', sermonId: 'a' }, { id: 'e2', date: dia(9), time: '10:00', place: 'sede', type: 'Escola bíblica', sermonId: '' }, { id: 'e3', date: dia(12), time: '18:00', place: 'anexo', type: 'Jovens', sermonId: 'b' }, { id: 'e0', date: dia(-5), time: '19:00', place: 'sede', type: 'Culto', sermonId: 'c' }];
const BASE = [S('a', 'A graça que nos alcança no meio do deserto e nos conduz à terra prometida', DEZ, { fav: true }),
  S('b', 'Amor que não falha', DEZ - 864e5, { log: [{ d: 1 }], category: 'Santa Ceia' }), S('c', 'Mateus e o chamado', NOV, { serie: { n: 'Evangelhos', p: 1 } })];

async function abrir(page) {
  await page.route('**/*', (r) => (r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort()));
  await page.addInitScript(({ sermons, AG }) => {
    if (sessionStorage.getItem('mp.t.seed')) return; sessionStorage.setItem('mp.t.seed', '1');
    localStorage.setItem('pulpito.local', 'true');
    localStorage.setItem('pulpito.v1', JSON.stringify(sermons));
    localStorage.setItem('pulpito.agenda', JSON.stringify(AG));
    localStorage.setItem('pulpito.meta', JSON.stringify({ name: 'Pr. Teste', welcomed: 1, onb: 1 }));
    localStorage.setItem('mp.prefs', JSON.stringify({ ui: 'pt', theme: 'auto' }));
    localStorage.setItem('mp.tip', 'true'); localStorage.setItem('mp.tipc2', '9'); localStorage.setItem('mp.instx', '1');
  }, { sermons: BASE, AG });
  await page.goto('/app/index.html');
  await page.waitForFunction(() => !!window.mpDS);
  await page.evaluate(() => { mpDS.local(); });
  await page.waitForTimeout(250);
  await page.evaluate(() => mpDS.go('agenda'));
  await page.waitForTimeout(250);
}
const estado = (page) => page.evaluate(() => {
  const v = document.querySelector('.view');
  return [v && v.dataset.tab, !!document.querySelector('.ov'), !!document.querySelector('#ed'), !!document.querySelector('.pg'),
    document.documentElement.className, v && v.innerHTML.length, localStorage.getItem('pulpito.v1').length].join('|');
});

test('Agenda v4: próxima pregação no painel e as demais em lista agrupada', async ({ page }) => {
  await abrir(page);
  await expect(page.locator('.ag-focus .ev')).toHaveCount(1);
  await expect(page.locator('.ag-focus')).toContainText('A graça que nos alcança');
  await expect(page.locator('.ag-grp').first().locator('.ev')).toHaveCount(2);
  const ti = page.locator('.ag-focus .link span');
  const m = await ti.evaluate((el) => ({ h: el.getBoundingClientRect().height, lh: parseFloat(getComputedStyle(el).lineHeight) }));
  expect(m.h).toBeLessThanOrEqual(m.lh * 2 + 2);
  for (const b of await page.locator('.ev-cal').all()) { const r = await b.boundingBox(); expect(r.width).toBeGreaterThanOrEqual(44); expect(r.height).toBeGreaterThanOrEqual(44); }
  const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('.ag-focus .ev-cal').click()]);
  expect(dl.suggestedFilename()).toMatch(/^meu-pulpito-.*\.ics$/);
  await page.locator('[data-act=agMode][data-m=month]').click();
  await expect(page.locator('.mgrid')).toBeVisible();
  await page.locator('[data-act=agMode][data-m=hist]').click();
  await expect(page.locator('.view[data-tab=agenda]')).toContainText('registrad');
});

test('Agenda v4: todas as ações da tela continuam respondendo', async ({ page }) => {
  test.setTimeout(240000);
  const erros = []; page.on('pageerror', (e) => erros.push(e.message));
  await abrir(page);
  const sel = '.view[data-tab=agenda] [data-act]';
  const n = await page.locator(sel).count();
  expect(n).toBeGreaterThan(15);
  const semEfeito = [];
  for (let i = 0; i < n; i++) {
    await page.evaluate(() => sessionStorage.removeItem('mp.t.seed'));
    await page.reload(); await page.waitForFunction(() => !!window.mpDS);
    await page.evaluate(() => mpDS.local()); await page.waitForTimeout(200);
    await page.evaluate(() => mpDS.go('agenda')); await page.waitForTimeout(200);
    const el = page.locator(sel).nth(i);
    if (!(await el.count()) || !(await el.isVisible())) continue;
    const act = await el.getAttribute('data-act');
    const ativo = (await el.getAttribute('aria-pressed')) === 'true';
    const antes = await estado(page);
    await el.scrollIntoViewIfNeeded(); await el.click();
    let depois = antes;
    for (let k = 0; k < 15 && depois === antes; k++) { await page.waitForTimeout(200); depois = await estado(page); }
    if (antes === depois && !ativo && act !== 'evCal') semEfeito.push(act); // evCal baixa o .ics (conferido no teste acima)
  }
  expect(semEfeito, 'ações sem efeito: ' + semEfeito.join(', ')).toEqual([]);
  expect(erros).toEqual([]);
});
