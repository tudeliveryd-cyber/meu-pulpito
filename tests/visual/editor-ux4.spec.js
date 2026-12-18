// UX PR 4: Editor. Etiquetas numa linha (favorito, categoria, série, «⋯»), o resto com nome dentro de «⋯»,
// salvamento sempre com texto («Salvo às 14:32»; no celular só «✓ 14:32», «Salvando…», «Só neste aparelho») e barra em dois grupos.
const { test, expect } = require('@playwright/test');

async function abrir(page, html) {
  await page.route('**/*', (r) => (r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort()));
  await page.addInitScript((html) => {
    if (sessionStorage.getItem('mp.t.seed')) return; sessionStorage.setItem('mp.t.seed', '1');
    localStorage.setItem('pulpito.local', 'true');
    localStorage.setItem('pulpito.v1', JSON.stringify([{ id: 'a', html, category: 'Evangelismo com um nome bem comprido', serie: { n: 'Romanos', p: 2 }, created: 1, updated: Date.now() - 60000, v: 2, log: [] }]));
    localStorage.setItem('pulpito.meta', JSON.stringify({ name: 'Pr. Teste', welcomed: 1, onb: 1 }));
    localStorage.setItem('mp.prefs', JSON.stringify({ ui: 'pt', theme: 'auto' }));
    localStorage.setItem('mp.tip', 'true'); localStorage.setItem('mp.tipc2', '9'); localStorage.setItem('mp.instx', '1');
  }, html);
  await page.goto('/app/index.html');
  await page.waitForFunction(() => !!window.mpDS);
  await page.evaluate(() => mpDS.local()); await page.waitForTimeout(300);
  await page.evaluate(() => mpDS.edit('a')); await page.waitForTimeout(500);
}
const H = '<h1>A graça que salva</h1><h2>Introdução</h2><p>Texto de abertura.</p><h2>Ponto um</h2><p>Explicação.</p>';

test('Etiquetas numa linha só e o resto com nome em «⋯»', async ({ page }) => {
  await abrir(page, H);
  const tops = await page.locator('#edMeta .tag').evaluateAll((b) => b.map((x) => Math.round(x.getBoundingClientRect().top)));
  expect(new Set(tops).size).toBe(1);
  await expect(page.locator('#edMeta [data-act=edLang]')).toHaveCount(0);
  await page.locator('[data-act=edMetaMore]').click();
  const sh = page.locator('.sheet');
  await expect(sh).toContainText('Idioma da mensagem');
  await expect(sh).toContainText('Detalhes');
  await expect(sh).toContainText('Organizar');
  await expect(sh).toContainText('palavras');
  await sh.locator('[data-act=edLang]').click();
  await expect(page.locator('.sheet .em-row')).toHaveCount(0);
  const s = await page.evaluate(() => JSON.parse(localStorage.getItem('pulpito.v1'))[0]);
  expect(s.lang).toBe('es');
  await page.locator('[data-act=edMetaMore]').click();
  await page.locator('.sheet [data-act=edInfo]').click();
  await expect(page.locator('#ifOk')).toBeVisible();
});

test('Sermão vazio mantém «Modelos» visível na linha', async ({ page }) => {
  await abrir(page, '<h1></h1>');
  await expect(page.locator('#edMeta [data-act=edTpl]')).toBeVisible();
});

test('Salvamento sempre com texto: «Salvando…» e depois «Salvo às HH:MM»', async ({ page }) => {
  await abrir(page, H);
  const sv = page.locator('#edSaved .st');
  await expect(sv).toBeVisible();
  await expect(sv).toHaveAttribute('aria-label', /^Salvo às \d{2}:\d{2}$/);
  await expect(sv.locator('.sv-h')).toBeVisible();
  await page.locator('#ed p').first().click(); await page.keyboard.press('End'); await page.keyboard.type(' Mais.');
  await expect(sv).toHaveText('Salvando…');
  await expect(sv).toHaveAttribute('aria-label', /^Salvo às \d{2}:\d{2}$/, { timeout: 8000 });
});

test('Barra de formatação em dois grupos (Formatar | Inserir)', async ({ page }) => {
  await abrir(page, H);
  const sep = page.locator('#tb .fmt .fmt-sep');
  await expect(sep).toHaveCount(1);
  const ordem = await page.locator('#tb .fmt > *').evaluateAll((e) => e.map((x) => x.dataset.act || x.className));
  expect(ordem.indexOf('fmt-sep')).toBe(ordem.indexOf('fmtHl') + 1);
  const r = await page.locator('#tb .fmt').evaluate((el) => el.scrollWidth <= el.clientWidth + 1);
  expect(r).toBe(true);
});
