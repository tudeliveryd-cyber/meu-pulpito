// B1: índice de referências dos sermões e «Seus sermões com este texto» na Bíblia e no Estudo da Passagem.
// O índice é calculado no aparelho a partir do texto dos sermões: nada é gravado e nada toca o Firebase.
// Roda o app de verdade em modo local, com sermões de teste (nenhum dado real).
const { test, expect } = require('@playwright/test');

const JOAO = 42; // índice do livro de João
const S = (id, lang, title, corpo, extra) => Object.assign({ id, lang, category: '', fav: false, created: 1, updated: 1000 + id.length, log: [], v: 2,
  html: `<h1>${title}</h1>${corpo}` }, extra || {});
const BASE = [
  S('pt1', 'pt', 'O amor de Deus', '<h2>Introdução</h2><p>Como diz Jo 3:16, Deus amou o mundo.</p>'),
  S('pt2', 'pt', 'Vida eterna', '<p>Lemos em João 3.16 que quem crê tem a vida.</p><p>Veja também Isaías 53:5 e 1 Co 13.4-7.</p>'),
  S('es1', 'es', 'El amor de Dios', '<p>Según Juan 3:16, Dios amó al mundo.</p>'),
  S('es2', 'es', 'Creer y vivir', '<p>Leamos San Juan 3:16-18 con atención.</p><p>Y el Sal 119.105 nos guía.</p>'),
  S('base', 'pt', 'Nascer de novo', '<blockquote data-ref="João 3:1-8"></blockquote><h2>Nicodemos</h2><p>Um homem que veio de noite.</p>'),
  S('neg', 'pt', 'Sem referências', '<p>Eram os 5.150 homens, às 10:30, na 2.400 e ali 3:16 não é texto.</p>'),
  S('apagado', 'pt', 'Na lixeira', '<p>João 3:16</p>', { deleted: 1 }),
];

async function abrir(page, { lang = 'pt', sermons = BASE } = {}) {
  await page.route('**/*', (r) => (r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort()));
  await page.addInitScript(({ lang, sermons }) => {
    if (sessionStorage.getItem('mp.t.seed')) return; sessionStorage.setItem('mp.t.seed', '1');
    localStorage.setItem('pulpito.local', 'true');
    localStorage.setItem('pulpito.v1', JSON.stringify(sermons));
    localStorage.setItem('pulpito.agenda', '[]');
    localStorage.setItem('pulpito.meta', JSON.stringify({ name: 'Pr. Teste', welcomed: 1, onb: 1 }));
    localStorage.setItem('mp.prefs', JSON.stringify({ ui: lang, theme: 'auto' }));
    localStorage.setItem('mp.tip', 'true'); localStorage.setItem('mp.tipc2', '9'); localStorage.setItem('mp.instx', '1');
  }, { lang, sermons });
  await page.goto('/app/index.html');
  await page.waitForFunction(() => !!window.mpDS && !!window.mpApp && !!window.mpApp.sermonsFor);
  await page.evaluate(() => mpDS.local());
  await page.waitForTimeout(300);
}
const ids = (page, b, c, vs) => page.evaluate(([b, c, vs]) => mpApp.sermonsFor(b, c, vs).map((o) => o.s.id), [b, c, vs]);

test('Índice: acha Jo 3:16, João 3.16, Juan 3:16 e San Juan 3:16-18, e ignora números que não são referência', async ({ page }) => {
  await abrir(page);
  expect((await ids(page, JOAO, 3, [16])).sort()).toEqual(['es1', 'es2', 'pt1', 'pt2']);
  expect(await ids(page, JOAO, 3, [17])).toEqual(['es2']);
  // capítulo inteiro: o sermão com Texto base vem primeiro
  const cap = await ids(page, JOAO, 3, null);
  expect(cap[0]).toBe('base');
  expect(cap.sort()).toEqual(['base', 'es1', 'es2', 'pt1', 'pt2']);
  // outras formas: Isaías, 1 Coríntios com ponto e intervalo, Salmo 119 com versículo de 3 algarismos
  expect(await ids(page, 22, 53, [5])).toEqual(['pt2']);
  expect(await ids(page, 45, 13, [6])).toEqual(['pt2']);
  expect(await ids(page, 18, 119, [105])).toEqual(['es2']);
  // «os 5.150», «às 10:30», «na 2.400» e «ali 3:16» não viram referência; sermão na lixeira não entra
  const todos = await page.evaluate(() => { const o = new Set(); for (let b = 0; b < 66; b++) for (let c = 1; c <= 150; c++) mpApp.sermonsFor(b, c, null).forEach((x) => o.add(x.s.id)); return [...o]; });
  expect(todos).not.toContain('neg');
  expect(todos).not.toContain('apagado');
  // o texto do sermão não muda
  const antes = await page.evaluate(() => localStorage.getItem('pulpito.v1'));
  await page.evaluate(() => mpApp.sermonsFor(42, 3, [16]));
  expect(await page.evaluate(() => localStorage.getItem('pulpito.v1'))).toBe(antes);
});

test('Índice: com 500 sermões, a lista aparece em menos de 300 ms', async ({ page }) => {
  const formas = ['Jo 3:16', 'João 3.16', 'Juan 3:16', 'Romanos 8:28', 'Sl 23:1', 'Mateus 5:3-12', 'Efésios 2.8', 'Hechos 2:38'];
  const muitos = Array.from({ length: 500 }, (_, i) => S('m' + i, i % 2 ? 'es' : 'pt', 'Sermão ' + i,
    `<blockquote data-ref="${formas[(i + 3) % formas.length]}"></blockquote>` +
    Array.from({ length: 12 }, (_, k) => `<h2>Ponto ${k}</h2><p>${'Texto do ponto com explicação e aplicação para a igreja. '.repeat(6)} Veja ${formas[(i + k) % formas.length]}.</p>`).join('')));
  await abrir(page, { sermons: muitos });
  const r = await page.evaluate(() => { const t0 = performance.now(); const l = mpApp.sermonsFor(42, 3, [16]); return { ms: performance.now() - t0, n: l.length }; });
  expect(r.n).toBeGreaterThan(400);
  expect(r.ms).toBeLessThan(300);
  // na tela da Bíblia, da troca de capítulo até a lista aparecer (com o texto bíblico já carregado)
  await page.evaluate(() => mpApp.openBible(42, 5));
  await page.waitForSelector('.view[data-tab=bible] .verses .vs', { timeout: 15000 });
  const ui = await page.evaluate(() => { const t0 = performance.now(); mpApp.openBible(42, 3, [16]); return { ms: performance.now() - t0, ok: !!document.querySelector('.srx') }; });
  expect(ui.ok).toBe(true);
  expect(ui.ms).toBeLessThan(300);
});

test('Bíblia: «Seus sermões com este texto» aparece no capítulo e na seleção, e abre o sermão', async ({ page }) => {
  await abrir(page);
  await page.evaluate(() => mpApp.openBible(42, 3));
  await page.waitForSelector('.view[data-tab=bible] .verses .vs', { timeout: 15000 });
  const sec = page.locator('.view[data-tab=bible] .srx');
  await expect(sec.locator('.srx-h')).toContainText('Seus sermões com este texto');
  await expect(sec.locator('.srx-l > .mini')).toHaveCount(4);
  await expect(sec.locator('.srx-more')).toHaveText('Ver os 5 sermões');
  await expect(sec.locator('.srx-l > .mini').first()).toContainText('Nascer de novo');
  await expect(sec.locator('.srx-l > .mini').first()).toContainText('Texto base');
  await sec.locator('.srx-more').click();
  await expect(sec.locator('.srx-l > .mini')).toHaveCount(5);
  // atalho no alto da tela leva até a lista
  await expect(page.locator('.srx-chip')).toHaveText('Seus sermões (5)');
  await page.locator('.srx-chip').click();
  await expect(sec.locator('.srx-h')).toBeInViewport();
  // selecionar o versículo 16 filtra
  await page.locator('.vs[data-v="16"]').click();
  await expect(sec.locator('.srx-l > .mini')).toHaveCount(4);
  await expect(sec).not.toContainText('Nascer de novo');
  // capítulo sem sermões: nada aparece
  await page.evaluate(() => mpApp.openBible(42, 5));
  await page.waitForSelector('.view[data-tab=bible] .verses .vs');
  await expect(page.locator('.view[data-tab=bible] .srx')).toHaveCount(0);
  await expect(page.locator('.srx-chip')).toHaveCount(0);
  // tocar abre o sermão no Editor
  await page.evaluate(() => mpApp.openBible(42, 3, [16]));
  await page.locator('.srx-l > .mini', { hasText: 'O amor de Deus' }).click();
  await expect(page.locator('#ed')).toContainText('Como diz Jo 3:16');
});

test('Bíblia em espanhol: «Sus sermones con este texto» e alvos de 44 px', async ({ page }) => {
  await abrir(page, { lang: 'es' });
  await page.evaluate(() => mpApp.openBible(42, 3));
  await page.waitForSelector('.view[data-tab=bible] .verses .vs', { timeout: 15000 });
  const sec = page.locator('.view[data-tab=bible] .srx');
  await expect(sec.locator('.srx-h')).toContainText('Sus sermones con este texto');
  await expect(sec.locator('.srx-more')).toHaveText('Ver los 5 sermones');
  await expect(sec.locator('.srx-l > .mini').first()).toContainText('Juan 3:1-8');
  for (const b of await sec.locator('.srx-l > .mini').all()) {
    const r = await b.boundingBox(); expect(r.height).toBeGreaterThanOrEqual(44);
  }
  // o link «Ver los…» usa a área de toque de 44 px do padrão (::after)
  const h = await sec.locator('.srx-more').evaluate((el) => parseFloat(getComputedStyle(el, '::after').height) || parseFloat(getComputedStyle(el, '::after').minHeight));
  expect(h).toBeGreaterThanOrEqual(44);
});

test('Estudo da Passagem: mostra os sermões do texto e abre o sermão', async ({ page }) => {
  await abrir(page);
  await page.waitForFunction(() => !!window.mpEst);
  await page.evaluate(() => mpEst.openPsg(42, 3, 16, 16));
  const box = page.locator('#esPsg #esMy');
  await expect(box.locator('.es-h')).toHaveText('Seus sermões com este texto', { timeout: 15000 });
  await expect(box.locator('.srx-l > .mini')).toHaveCount(4);
  await box.locator('.srx-l > .mini', { hasText: 'Vida eterna' }).click();
  await expect(page.locator('#ed')).toContainText('João 3.16');
});

const fs = require('fs');
let AXE = null;
try { AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'); } catch (e) { /* axe-core ausente: o teste de contraste é pulado */ }
for (const theme of ['light', 'dark']) {
  test(`Contraste da lista de sermões na Bíblia e no Estudo (${theme})`, async ({ page }) => {
    test.skip(!AXE, 'axe-core não instalado');
    await abrir(page);
    await page.evaluate((m) => mpDS.theme(m), theme);
    await page.evaluate(() => mpApp.openBible(42, 3));
    await page.waitForSelector('.view[data-tab=bible] .srx', { timeout: 15000 });
    await page.addScriptTag({ content: AXE });
    const run = () => page.evaluate(async () => { const x = await axe.run({ include: [['.srx-l'], ['.srx-h']] }, { runOnly: ['color-contrast'] }); return x.violations.flatMap((v) => v.nodes.map((n) => n.target.join(' '))); });
    expect(await run()).toEqual([]);
    await page.waitForFunction(() => !!window.mpEst);
    await page.evaluate(() => mpEst.openPsg(42, 3, 16, 16));
    await page.waitForSelector('#esMy .srx-l', { timeout: 15000 });
    await page.waitForTimeout(800); // espera a animação de entrada da tela terminar
    expect(await page.evaluate(async () => { const x = await axe.run({ include: [['#esMy']] }, { runOnly: ['color-contrast'] }); return x.violations.flatMap((v) => v.nodes.map((n) => n.target.join(' '))); })).toEqual([]);
  });
}
