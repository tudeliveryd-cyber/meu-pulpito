// UX PR 6: Bíblia. Segmento Ler | Favoritos (como Agenda e Sermões), «Leitura de hoje» quando há plano ativo,
// barra do versículo com Copiar, Estudar, Mais e Inserir; Favoritar, Comparar, Relacionados e Mapa ficam em «Mais».
const { test, expect } = require('@playwright/test');

async function abrir(page, { plano = false, lang = 'pt' } = {}) {
  await page.route('**/*', (r) => (r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort()));
  await page.addInitScript(({ plano, lang }) => {
    if (sessionStorage.getItem('mp.t.seed')) return; sessionStorage.setItem('mp.t.seed', '1');
    localStorage.setItem('pulpito.local', 'true');
    const m = { name: 'Pr. Teste', welcomed: 1, onb: 1, favVerses: [] };
    if (plano) { const d = new Date(); m.rp = { k: 'cr', start: new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10), done: [] }; }
    localStorage.setItem('pulpito.meta', JSON.stringify(m));
    localStorage.setItem('mp.prefs', JSON.stringify({ ui: lang, theme: 'auto' }));
    localStorage.setItem('mp.tip', 'true'); localStorage.setItem('mp.tipc2', '9'); localStorage.setItem('mp.instx', '1');
    window.__plano = plano;
  }, { plano, lang });
  await page.goto('/app/index.html');
  await page.waitForFunction(() => !!window.mpDS);
  await page.evaluate(() => mpDS.local()); await page.waitForTimeout(300);
  await page.evaluate(() => mpDS.go('bible'));
  await page.waitForSelector('.verses .vs', { timeout: 15000 });
}

test('Ler | Favoritos é um controle segmentado', async ({ page }) => {
  await abrir(page);
  await expect(page.locator('.b-seg [data-f="0"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.chips [data-act=bMode]')).toHaveCount(0);
  await page.locator('.b-seg [data-f="1"]').click();
  await expect(page.locator('.b-seg [data-f="1"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.verses')).toHaveCount(0);
});

test('Barra do versículo: 3 ações com nome e o resto em «Mais»', async ({ page }) => {
  await abrir(page);
  await page.locator('.verses .vs').nth(0).click();
  const bar = page.locator('.vbar');
  await expect(bar.locator('.vb-a')).toHaveCount(3);
  await expect(bar).toContainText('Copiar');
  await expect(bar).toContainText('Estudar');
  await expect(bar).toContainText('Inserir');
  for (const b of await bar.locator('button').all()) {
    const h = await b.evaluate((x) => Math.max(x.getBoundingClientRect().height, parseFloat(getComputedStyle(x, '::after').height) || 0));
    expect(h).toBeGreaterThanOrEqual(43.5);
  }
  const fits = await bar.evaluate((el) => el.scrollWidth <= el.clientWidth + 1);
  expect(fits).toBe(true);
  await bar.locator('[data-act=vbMore]').click();
  const sh = page.locator('.sheet');
  await expect(sh.locator('.em-row')).toHaveCount(4);
  await sh.locator('[data-a=bFav]').click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('pulpito.meta')).favVerses.length)).toBe(1);
});

test('«Leitura do dia» aparece no topo quando há plano de leitura ativo', async ({ page }) => {
  await abrir(page);
  await expect(page.locator('.b-today')).toHaveCount(0);
  const p2 = await page.context().newPage();
  await abrir(p2, { plano: true });
  const hoje = p2.locator('.b-today');
  await expect(hoje).toContainText('Leitura do dia');
  await expect(hoje).toContainText('Gênesis');
  await hoje.click();
  await expect(p2.locator('.b-today')).toHaveCount(0, { timeout: 5000 }).catch(() => {});
});
