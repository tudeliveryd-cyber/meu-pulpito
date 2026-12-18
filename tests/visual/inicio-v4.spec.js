// Início v4: a reformulação visual não pode perder nenhuma ação antiga.
// Clica em cada botão da Início (um por vez, a partir de uma Início limpa) e confere que
// algo acontece (outra tela, folha aberta, editor ou Pregar) e que não há erro de JavaScript.
// Também confere nome/foto dinâmicos e títulos longos em PT e ES. Modo local: nada toca o Firebase.
const { test, expect } = require('@playwright/test');

const corpo = ['Introdução', 'Primeiro ponto', 'Conclusão'].map((p) => `<h2>${p}</h2><p>${'Texto do ponto. '.repeat(20)}</p>`).join('');
const S = (id, title, upd, extra) => Object.assign({ id, lang: 'pt', category: '', fav: false, created: upd, updated: upd, log: [], v: 2,
  html: `<h1>${title}</h1><blockquote data-ref="Salmos 23:1-6"></blockquote>${corpo}` }, extra || {});
const dia = (n) => new Date(Date.now() + 864e5 * n).toISOString().slice(0, 10);
const LONGO = { pt: 'A graça que nos alcança no meio do deserto e nos conduz à terra prometida',
  es: 'La gracia que nos alcanza en medio del desierto y nos conduce a la tierra prometida' };
const BASE = (lang) => [S('a', LONGO[lang], 5000, { fav: true }), S('b', 'Amor que não falha', 3000, { log: [{ d: 1 }] }), S('c', 'Mateus e o chamado', 2000)];
const AGENDA = [{ id: 'e1', date: dia(2), time: '19:00', place: 'sede', type: 'Culto', sermonId: 'a' },
  { id: 'e2', date: dia(10), time: '10:00', place: 'sede', type: 'Escola bíblica', sermonId: '' }];

async function abrir(page, { lang = 'pt', meta = { name: 'Pr. Teste' } } = {}) {
  await page.route('**/*', (r) => (r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort()));
  await page.addInitScript(({ sermons, agenda, lang, meta }) => {
    if (sessionStorage.getItem('mp.t.seed')) return; sessionStorage.setItem('mp.t.seed', '1');
    localStorage.setItem('pulpito.local', 'true');
    localStorage.setItem('pulpito.v1', JSON.stringify(sermons));
    localStorage.setItem('pulpito.agenda', JSON.stringify(agenda));
    localStorage.setItem('pulpito.meta', JSON.stringify(Object.assign({ welcomed: 1, onb: 1 }, meta)));
    localStorage.setItem('mp.prefs', JSON.stringify({ ui: lang, theme: 'auto' }));
    localStorage.setItem('mp.tip', 'true'); localStorage.setItem('mp.tipc2', '9'); localStorage.setItem('mp.instx', '1');
  }, { sermons: BASE(lang), agenda: AGENDA, lang, meta });
  await page.goto('/app/index.html');
  await page.waitForFunction(() => !!window.mpDS);
  await page.evaluate(() => mpDS.local());
  await page.waitForTimeout(300);
}
const estado = (page) => page.evaluate(() => {
  const v = document.querySelector('.view');
  return [v && v.dataset.tab, !!document.querySelector('.ov'), !!document.querySelector('#ed'), !!document.querySelector('.pg'),
    document.querySelectorAll('.view').length, location.hash, document.documentElement.className].join('|');
});

test('Início v4: nome e foto do pastor vêm da conta, sem nome fixo', async ({ page }) => {
  await abrir(page, { meta: { name: 'Pra. Ana Beatriz Nogueira', photo: 'icon-192.png' } });
  const hd = page.locator('.hd4');
  await expect(hd).toContainText('Pra. Ana Beatriz Nogueira');
  await expect(hd.locator('.iconbtn img')).toHaveAttribute('src', 'icon-192.png');
  await page.evaluate(() => { const m = JSON.parse(localStorage.getItem('pulpito.meta')); delete m.name; delete m.photo; localStorage.setItem('pulpito.meta', JSON.stringify(m)); });
  await page.reload(); await page.waitForFunction(() => !!window.mpDS); await page.evaluate(() => mpDS.local()); await page.waitForTimeout(300);
  await expect(page.locator('.hd4-hi b')).toHaveText('Pastor');
  await expect(page.locator('.hd4 .iconbtn img')).toHaveCount(0);
});

for (const lang of ['pt', 'es']) {
  test(`Início v4: título longo em ${lang} fica em até 2 linhas, sem sair do painel`, async ({ page }) => {
    await abrir(page, { lang });
    const ti = page.locator('.focus4 .nextp.cont .sn-tx span.serif');
    await expect(ti).toHaveText(LONGO[lang]);
    const m = await ti.evaluate((el) => ({ h: el.getBoundingClientRect().height, lh: parseFloat(getComputedStyle(el).lineHeight), w: el.scrollWidth, cw: el.parentElement.clientWidth }));
    expect(m.h).toBeLessThanOrEqual(m.lh * 2 + 2);
    expect(m.w).toBeLessThanOrEqual(m.cw + 1);
    // o painel principal vem antes dos avisos
    const ordem = await page.evaluate(() => { const f = document.querySelector('.focus4'), n = document.querySelector('.notes4'); return !n || !!(f.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING); });
    expect(ordem).toBe(true);
  });
}

test('Início v4: todas as ações da tela continuam respondendo', async ({ page }) => {
  test.setTimeout(300000);
  const erros = []; page.on('pageerror', (e) => erros.push(e.message));
  await abrir(page);
  const sel = '.view[data-tab=home] [data-act]:not(form), .view[data-tab=home] a[href]';
  const n = await page.locator(sel).count();
  expect(n).toBeGreaterThan(25);
  // ações que só mudam algo dentro da própria Início (ou dependem de permissão do aparelho)
  const locais = new Set(['resNo', 'instHide', 'pvHide', 'rfHide', 'annHide', 'recG', 'video', 'refer']);
  const semEfeito = [];
  for (let i = 0; i < n; i++) {
    // Início limpa a cada clique: dados de volta ao estado inicial
    await page.evaluate(() => sessionStorage.removeItem('mp.t.seed'));
    await page.reload(); await page.waitForFunction(() => !!window.mpDS); await page.evaluate(() => mpDS.local());
    await page.waitForTimeout(250);
    const el = page.locator(sel).nth(i);
    if (!(await el.count())) continue;
    const act = (await el.getAttribute('data-act')) || 'link';
    if (act === 'link' || (await el.getAttribute('data-ext'))) continue;
    if (!(await el.isVisible())) continue;
    const antes = await estado(page);
    await el.scrollIntoViewIfNeeded();
    await el.click();
    let depois = antes;
    for (let k = 0; k < 15 && depois === antes; k++) { await page.waitForTimeout(200); depois = await estado(page); }
    if (antes === depois && !locais.has(act)) semEfeito.push(act);
  }
  expect(semEfeito, 'ações sem efeito: ' + semEfeito.join(', ')).toEqual([]);
  expect(erros).toEqual([]);
});

test('Início v4: menu inferior com alvos de toque de 44 px ou mais', async ({ page }, info) => {
  test.skip(info.project.name.startsWith('desktop'), 'no computador o menu é lateral');
  await abrir(page);
  const bs = await page.locator('.nav .in > button:visible').evaluateAll((b) => b.map((x) => { const r = x.getBoundingClientRect(); return [r.width, r.height]; }));
  // no tablet (layout largo) o menu vira barra lateral, com Novo sermão e Configurações além das 5 abas
  const largo = await page.evaluate(() => matchMedia('(min-width:768px) and (min-height:560px)').matches);
  if (largo) expect(bs.length).toBeGreaterThanOrEqual(5); else expect(bs.length).toBe(5);
  for (const [w, h] of bs) { expect(w).toBeGreaterThanOrEqual(44); expect(h).toBeGreaterThanOrEqual(44); }
});
