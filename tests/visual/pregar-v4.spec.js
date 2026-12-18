// Modo Pregar v4: barra superior com alvos de 44 px, índice agrupado com a parte atual em destaque; todas as ações respondendo.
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
async function abrirPregar(page) {
  await page.waitForFunction(() => !!window.mpDS);
  await page.evaluate(() => { mpDS.local(); }); await page.waitForTimeout(200);
  await page.evaluate(() => mpDS.preach('a'));
  await page.waitForSelector('#pg .pg-text h2'); await page.waitForTimeout(300);
}
async function abrir(page) { await semear(page); await page.goto('/app/index.html'); await abrirPregar(page); }
async function recarregar(page) {
  await page.evaluate(() => sessionStorage.removeItem('mp.t.seed'));
  await page.reload(); await abrirPregar(page);
}
const estado = (page) => page.evaluate(() => {
  const v = document.querySelector('.view');
  return [v && v.dataset.tab, !!document.querySelector('.ov'), !!document.querySelector('#ed'), !!document.querySelector('.pg'), document.querySelector('#pg') && document.querySelector('#pg').className, document.querySelector('#pgScroll') && Math.round(document.querySelector('#pgScroll').scrollTop / 10), document.querySelector('#pgT') && document.querySelector('#pgT').textContent, document.querySelector('#pgLang') && document.querySelector('#pgLang').textContent,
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
    if ((await el.getAttribute('data-act')) === 'pgClose' && antesDe) continue;
    const act = (await el.getAttribute('data-es')) || (await el.getAttribute('data-act'));
    const antes = await estado(page);
    await el.scrollIntoViewIfNeeded(); await el.click();
    let depois = antes;
    for (let k = 0; k < 15 && depois === antes; k++) { await page.waitForTimeout(200); depois = await estado(page); }
    if (antes === depois) semEfeito.push(act);
  }
  return [n, semEfeito];
}

test('Modo Pregar v4: barra superior, índice agrupado e parte atual', async ({ page }) => {
  await abrir(page);
  await page.evaluate(() => document.querySelector('#pg').classList.add('show'));
  for (const s of ['[data-act=pgClose]', '#pgTimer', '#pgLang', '[data-act=pgSet]', '#pgRec']) {
    const r = await page.locator('#pg .pg-top ' + s).boundingBox(); expect(r.height, s).toBeGreaterThanOrEqual(40);
  }
  for (const s of ['.prev', '.scr', '.next']) { const r = await page.locator('#pg .pg-bot ' + s).boundingBox(); expect(r.height).toBeGreaterThanOrEqual(48); }
  // ir até o ponto 1 e abrir o índice
  await page.evaluate(() => { const h = [...document.querySelectorAll('#pgText h2')].find((x) => /guia/.test(x.textContent)); document.querySelector('#pgScroll').scrollTop = h.offsetTop + 40; });
  await page.waitForTimeout(400);
  await page.evaluate(() => document.querySelector('#pgWhere').click());
  const cur = page.locator('.pg .sheet .pg-ix.cur');
  await expect(cur).toBeVisible();
  await expect(cur).toContainText('guia');
  const sh = await cur.evaluate((el) => getComputedStyle(el).boxShadow);
  expect(sh).not.toBe('none');
  await expect(page.locator('.pg .sheet .acts')).toHaveCSS('overflow', 'hidden');
  // tocar em outra parte do índice rola o texto
  const antes = await page.evaluate(() => document.querySelector('#pgScroll').scrollTop);
  await page.locator('.pg .sheet [data-ix]').last().click();
  await page.waitForTimeout(900);
  expect(await page.evaluate(() => document.querySelector('#pgScroll').scrollTop)).not.toBe(antes);
});

test('Modo Pregar v4: todas as ações da tela continuam respondendo', async ({ page }) => {
  test.setTimeout(300000);
  const erros = []; page.on('pageerror', (e) => erros.push(e.message));
  await abrir(page);
  const mostrar = async () => { await page.evaluate(() => { document.querySelector('#pg').classList.add('show'); document.querySelector('#pgScroll').scrollTop = 600; }); await page.waitForTimeout(200); };
  const [n1, s1] = await testar(page, '#pg .pg-top [data-act], #pg .pg-bot [data-act]', mostrar);
  const [n0, s0] = await testar(page, '#pg [data-act=pgClose]');
  expect(n1).toBeGreaterThan(6); expect(n0).toBe(1);
  const sem = [...s1, ...s0];
  expect(sem, 'ações sem efeito: ' + sem.join(', ')).toEqual([]);
  expect(erros).toEqual([]);
});
