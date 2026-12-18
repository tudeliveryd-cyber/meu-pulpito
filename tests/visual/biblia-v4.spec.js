// Bíblia v4: cabeçalho compacto, seletor em um bloco, texto em cartão, resultados em lista; todas as ações respondendo.
// Modo local: nada toca o Firebase nem dados reais.
const { test, expect } = require('@playwright/test');

async function semear(page) {
  await page.route('**/*', (r) => (r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort()));
  await page.addInitScript(() => {
    if (sessionStorage.getItem('mp.t.seed')) return; sessionStorage.setItem('mp.t.seed', '1');
    localStorage.setItem('pulpito.local', 'true');
    localStorage.setItem('pulpito.v1', '[]');
    localStorage.setItem('pulpito.agenda', '[]');
    localStorage.setItem('pulpito.meta', JSON.stringify({ name: 'Pr. Teste', welcomed: 1, onb: 1, favVerses: [{ ref: 'João 3:16', v: 'pt', text: 'Porque Deus amou o mundo', b: 42, c: 3, vs: [16] }] }));
    localStorage.setItem('mp.prefs', JSON.stringify({ ui: 'pt', theme: 'auto' }));
    localStorage.setItem('mp.tip', 'true'); localStorage.setItem('mp.tipc2', '9'); localStorage.setItem('mp.instx', '1');
  });
}
async function abrirBiblia(page) {
  await page.waitForFunction(() => !!window.mpDS);
  await page.evaluate(() => { mpDS.local(); }); await page.waitForTimeout(200);
  await page.evaluate(() => mpDS.go('bible'));
  await page.waitForSelector('.view[data-tab=bible] .verses .vs');
}
async function abrir(page) { await semear(page); await page.goto('/app/index.html'); await abrirBiblia(page); }
async function recarregar(page) {
  await page.evaluate(() => sessionStorage.removeItem('mp.t.seed'));
  await page.reload(); await abrirBiblia(page);
}
const estado = (page) => page.evaluate(() => {
  const v = document.querySelector('.view');
  return [v && v.dataset.tab, !!document.querySelector('.ov'), !!document.querySelector('#ed'), !!document.querySelector('.pg'),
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
    if ((await el.getAttribute('data-act')) === 'bMode' && (await el.getAttribute('aria-pressed')) === 'true') continue; // segmento já ativo
    const act = (await el.getAttribute('data-es')) || (await el.getAttribute('data-act'));
    const antes = await estado(page);
    await el.scrollIntoViewIfNeeded(); await el.click();
    let depois = antes;
    for (let k = 0; k < 15 && depois === antes; k++) { await page.waitForTimeout(200); depois = await estado(page); }
    if (antes === depois) semEfeito.push(act);
  }
  return [n, semEfeito];
}

test('Bíblia v4: seletor em um bloco, texto em cartão e alvos de toque', async ({ page }, info) => {
  await abrir(page);
  const bsel = page.locator('.view[data-tab=bible] .bsel');
  await expect(bsel).toBeVisible();
  const bg = await bsel.evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(bg).not.toBe('rgba(0, 0, 0, 0)');
  const sels = bsel.locator('select');
  await expect(sels).toHaveCount(3);
  for (const s of await sels.all()) { const r = await s.boundingBox(); expect(r.height).toBeGreaterThanOrEqual(44); }
  const vp = page.viewportSize();
  if (vp.width >= 600) {
    const [a, b] = [await sels.nth(0).boundingBox(), await sels.nth(1).boundingBox()];
    expect(Math.abs(a.y - b.y)).toBeLessThan(2); // livro, capítulo e versículo na mesma linha
  }
  const sh = await page.locator('.view[data-tab=bible] .verses').evaluate((el) => getComputedStyle(el).boxShadow);
  expect(sh).not.toBe('none');
  // trocar livro e capítulo continua funcionando
  const t0 = await page.locator('.verses .vs').first().innerText();
  await sels.nth(0).selectOption('42'); await page.waitForTimeout(300);
  await sels.nth(1).selectOption('3'); await page.waitForTimeout(300);
  await expect(page.locator('.verses .vs').nth(15)).toContainText('Deus');
  expect(await page.locator('.verses .vs').first().innerText()).not.toBe(t0);
  // busca por palavra: lista agrupada
  await page.fill('#bq', 'misericórdia'); await page.press('#bq', 'Enter'); await page.waitForTimeout(500);
  const res = page.locator('.view[data-tab=bible] .res');
  await expect(res.locator('button').first()).toBeVisible();
  const rr = await res.evaluate((el) => getComputedStyle(el).overflow);
  expect(rr).toBe('hidden');
  // selecionar versículo mostra a barra de ações
  await page.fill('#bq', ''); await page.press('#bq', 'Enter'); await page.waitForTimeout(300);
  await page.locator('.verses .vs').first().click();
  await expect(page.locator('.vbar')).toBeVisible();
  await expect(page.locator('.verses .vs').first()).toHaveAttribute('aria-pressed', 'true');
});

test('Bíblia v4: todas as ações da tela continuam respondendo', async ({ page }) => {
  test.setTimeout(300000);
  const erros = []; page.on('pageerror', (e) => erros.push(e.message));
  await abrir(page);
  const base = '.view[data-tab=bible]';
  // cabeçalho, filtros e um versículo
  const [n1, s1] = await testar(page, `${base} .between [data-act], ${base} .seg [data-act], ${base} .chips [data-act], ${base} .chips [data-es], ${base} .verses .vs:first-child`);
  // barra de ações do versículo selecionado
  const [n2, s2] = await testar(page, '.vbar [data-act], .vbar [data-es]', async () => { await page.locator('.verses .vs').nth(1).click(); await page.waitForSelector('.vbar'); });
  // favoritos
  const [n3, s3] = await testar(page, `${base} .res [data-act]`, async () => { await page.locator(`${base} .seg [data-f="1"]`).click(); await page.waitForTimeout(200); });
  expect(n1).toBeGreaterThan(3); expect(n2).toBeGreaterThan(3); expect(n3).toBeGreaterThan(0);
  const sem = [...s1, ...s2, ...s3];
  expect(sem, 'ações sem efeito: ' + sem.join(', ')).toEqual([]);
  expect(erros).toEqual([]);
});
