// Editor v4: barra superior translúcida, etiquetas em pílula, texto bíblico com filete, formatação em um bloco; todas as ações respondendo.
// Modo local: nada toca o Firebase nem dados reais.
const { test, expect } = require('@playwright/test');

async function semear(page) {
  await page.route('**/*', (r) => (r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort()));
  await page.addInitScript(() => {
    if (sessionStorage.getItem('mp.t.seed')) return; sessionStorage.setItem('mp.t.seed', '1');
    localStorage.setItem('pulpito.local', 'true');
    localStorage.setItem('pulpito.v1', JSON.stringify([{ id: 'a', lang: 'pt', category: '', fav: false, created: 1, updated: 1, log: [], v: 2, html: '<h1>A graça que nos alcança no meio do deserto</h1><blockquote data-ref="Salmos 23:1-6"></blockquote><h2>Introdução</h2><p>' + 'Texto. '.repeat(80) + '</p><h2>1. Ele me guia</h2><p>' + 'Texto. '.repeat(120) + '</p><h2>2. Ele me consola</h2><p>' + 'Texto. '.repeat(120) + '</p><h2>Conclusão</h2><p>Fim.</p>' }]));
    localStorage.setItem('pulpito.agenda', '[]');
    localStorage.setItem('pulpito.meta', JSON.stringify({ name: 'Pr. Teste', welcomed: 1, onb: 1, favVerses: [{ ref: 'João 3:16', v: 'pt', text: 'Porque Deus amou o mundo', b: 42, c: 3, vs: [16] }] }));
    localStorage.setItem('mp.prefs', JSON.stringify({ ui: 'pt', theme: 'auto' }));
    localStorage.setItem('mp.tip', 'true'); localStorage.setItem('mp.tipc2', '9'); localStorage.setItem('mp.instx', '1');
  });
}
async function abrirEditor(page) {
  await page.waitForFunction(() => !!window.mpDS);
  await page.evaluate(() => { mpDS.local(); }); await page.waitForTimeout(200);
  await page.evaluate(() => mpDS.edit('a'));
  await page.waitForSelector('#ed h2'); await page.waitForTimeout(300);
}
async function abrir(page) { await semear(page); await page.goto('/app/index.html'); await abrirEditor(page); }
async function recarregar(page) {
  await page.evaluate(() => sessionStorage.removeItem('mp.t.seed'));
  await page.reload(); await abrirEditor(page);
}
const estado = (page) => page.evaluate(() => {
  const v = document.querySelector('.view');
  return [v && v.dataset.tab, !!document.querySelector('.ov'), !!document.querySelector('#ed'), !!document.querySelector('.pg'), document.querySelector('#pg') && document.querySelector('#pg').className, document.querySelector('#pgScroll') && Math.round(document.querySelector('#pgScroll').scrollTop / 10), document.querySelector('#pgT') && document.querySelector('#pgT').textContent, document.querySelector('#tbSty') && document.querySelector('#tbSty').hidden, document.querySelector('#ed') && document.querySelector('#ed').innerHTML.length, [...document.querySelectorAll('[aria-pressed=true],[aria-expanded=true]')].length,
    document.documentElement.className, v && v.innerHTML.length, document.body.innerHTML.length, location.hash].join('|');
});
async function testar(page, sel, antesDe) {
  await recarregar(page); if (antesDe) await antesDe();
  const n = await page.locator(sel).count();
  const semEfeito = [];
  for (let i = 0; i < n; i++) {
    await recarregar(page); if (antesDe) await antesDe();
    const el = page.locator(sel).nth(i);
    if (!(await el.count()) || !(await el.isVisible())) continue;
    const act = (await el.getAttribute('data-es')) || (await el.getAttribute('data-act'));
    if (act === 'redo') continue; // sem nada para refazer não há efeito; coberto no teste abaixo
    const antes = await estado(page);
    await el.scrollIntoViewIfNeeded(); await el.click();
    let depois = antes;
    for (let k = 0; k < 15 && depois === antes; k++) { await page.waitForTimeout(200); depois = await estado(page); }
    if (antes === depois) semEfeito.push(act);
  }
  return [n, semEfeito];
}

test('Editor v4: barra superior, etiquetas, texto bíblico e formatação', async ({ page }) => {
  await abrir(page);
  for (const b of await page.locator('.ed-top .iconbtn').all()) { const r = await b.boundingBox(); expect(r.height).toBeGreaterThanOrEqual(44); }
  const bf = await page.locator('.ed-top').evaluate((el) => getComputedStyle(el).backdropFilter || getComputedStyle(el).webkitBackdropFilter || '');
  expect(bf).toContain('blur');
  for (const b of await page.locator('#edMeta .tag').all()) { const r = await b.boundingBox(); expect(r.height).toBeGreaterThanOrEqual(34); }
  const q = await page.locator('#ed blockquote').first().evaluate((el) => getComputedStyle(el).boxShadow);
  expect(q).toContain('inset');
  await expect(page.locator('.tb .fmt')).toHaveCSS('border-top-left-radius', /px/);
  // digitar continua funcionando e salva
  await page.locator('#ed p').first().click(); await page.keyboard.press('End'); await page.keyboard.type(' Nova frase.');
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => localStorage.getItem('pulpito.v1'))).toContain('Nova frase.');
});

test('Editor v4: todas as ações da tela continuam respondendo', async ({ page }) => {
  test.setTimeout(300000);
  const erros = []; page.on('pageerror', (e) => erros.push(e.message));
  await abrir(page);
  const foco = async () => { await page.locator('#ed p').first().click(); await page.keyboard.press('End'); await page.keyboard.down('Shift'); await page.keyboard.press('Home'); await page.keyboard.up('Shift'); await page.waitForTimeout(150); };
  const [n1, s1] = await testar(page, '.ed-top [data-act], #edMeta [data-act]');
  const [n2, s2] = await testar(page, '#tb .fmt [data-act], #tb .big [data-act]', foco);
  expect(n1).toBeGreaterThan(8); expect(n2).toBeGreaterThan(8);
  const sem = [...s1, ...s2];
  expect(sem, 'ações sem efeito: ' + sem.join(', ')).toEqual([]);
  expect(erros).toEqual([]);
});

test('Editor v4: desfazer e refazer', async ({ page }) => {
  await abrir(page);
  await page.locator('#ed p').first().click(); await page.keyboard.press('End'); await page.keyboard.type(' Teste refazer.');
  await page.waitForTimeout(1200);
  await page.locator('.ed-top [data-act=undo]').click(); await page.waitForTimeout(300);
  expect(await page.locator('#ed').innerText()).not.toContain('Teste refazer.');
  await page.locator('.ed-top [data-act=redo]').click(); await page.waitForTimeout(300);
  expect(await page.locator('#ed').innerText()).toContain('Teste refazer.');
});
