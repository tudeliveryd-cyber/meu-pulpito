// Central de Estudos Bíblicos: barra com Estudos, página inicial, busca integrada, Estudo da passagem,
// fichas ligadas, Biblioteca (personagens, livros, temas, linha do tempo), Mapas e Dicionários sem perder nada.
// Roda o app de verdade em modo local: nada toca o Firebase nem dados reais.
const { test, expect } = require('@playwright/test');

async function abrir(page, { lang = 'pt', theme = 'auto' } = {}) {
  await page.route('**/*', (r) => (r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort()));
  await page.addInitScript(({ lang, theme }) => {
    if (sessionStorage.getItem('mp.t.seed')) return; sessionStorage.setItem('mp.t.seed', '1');
    localStorage.setItem('pulpito.local', 'true');
    localStorage.setItem('pulpito.v1', JSON.stringify([{ id: 'a', lang, category: '', fav: false, created: 1, updated: 1, log: [], v: 2, html: '<h1>Sermão de teste</h1><p>Texto.</p>' }]));
    localStorage.setItem('pulpito.agenda', '[]');
    localStorage.setItem('pulpito.meta', JSON.stringify({ name: 'Pr. Teste', welcomed: 1, onb: 1 }));
    localStorage.setItem('mp.prefs', JSON.stringify({ ui: lang, theme }));
    localStorage.setItem('mp.tip', 'true'); localStorage.setItem('mp.tipc2', '9'); localStorage.setItem('mp.instx', '1');
  }, { lang, theme });
  await page.goto('/app/index.html');
  await page.waitForFunction(() => !!window.mpDS && !!window.mpEst);
  await page.evaluate(() => mpDS.local());
  await page.waitForTimeout(300);
}
const barra = (page) => page.locator('#navIn');
async function irEstudos(page) { await barra(page).locator('[data-k="est"]').click(); await expect(page.locator('.view[data-tab="est"]')).toBeVisible(); }

test('Barra: Início, Sermões, Bíblia, Estudos e Agenda (Dicionários saiu da barra)', async ({ page }) => {
  await abrir(page);
  const ks = await barra(page).locator('button[data-act="tab"]:not(.nav-set)').evaluateAll((b) => b.map((x) => x.dataset.k));
  expect(ks).toEqual(['home', 'list', 'bible', 'est', 'agenda']);
  await expect(barra(page).locator('[data-k="est"]')).toContainText('Estudos');
  await irEstudos(page);
  await expect(barra(page).locator('[data-k="est"]')).toHaveAttribute('aria-current', 'page');
});

test('Central: quatro áreas com página própria e o botão Estudos continua marcado', async ({ page }) => {
  await abrir(page);
  await irEstudos(page);
  await expect(page.locator('h1')).toHaveText('Central de Estudos Bíblicos');
  const areas = page.locator('.es-card[data-es="area"]');
  await expect(areas).toHaveCount(4);
  await expect(areas).toContainText(['Mapas Bíblicos', 'Dicionários Bíblicos', 'Curiosidades Bíblicas', 'Biblioteca de Estudos']);
  // Dicionários: tudo igual, com caminho de volta
  await areas.nth(1).click();
  await expect(page.locator('.dx-tile')).toHaveCount(4);
  await expect(barra(page).locator('[data-k="est"]')).toHaveAttribute('aria-current', 'page');
  await page.locator('.es-crumb').click();
  // Biblioteca
  await page.locator('.es-card[data-es="area"]').nth(3).click();
  await expect(page.locator('.view[data-tab="bibl"] .es-card')).toHaveCount(5);
  await page.locator('.es-crumb').click();
  // Mapas: sem o Atlas na branch, mostra o aviso e a busca de lugares
  await page.locator('.es-card[data-es="area"]').nth(0).click();
  await expect(page.locator('.es-atlas')).toBeVisible();
  await expect(page.locator('#esLib .es-row').first()).toBeVisible();
  await page.locator('.es-crumb').click();
  // Curiosidades: a tela atual, e o voltar leva à Central
  await page.locator('.es-card[data-es="area"]').nth(2).click();
  await expect(page.locator('#cuQ')).toBeVisible();
  await page.locator('[data-act="back"]').first().click();
  await expect(page.locator('.view[data-tab="est"]')).toBeVisible();
});

test('Busca integrada: passagem, pessoa e palavra', async ({ page }) => {
  await abrir(page);
  await irEstudos(page);
  const q = page.locator('#esQ');
  await q.fill('Atos 16');
  await expect(page.locator('#esRes')).toContainText('Estudar Atos 16');
  await q.fill('Paulo');
  await expect(page.locator('#esRes .es-row[data-es="p"]').first()).toContainText('Paulo');
  await expect(page.locator('#esRes')).toContainText('Buscar «Paulo» nos dicionários');
  await q.fill('graça');
  await page.locator('[data-es="dicq"]').click();
  await expect(page.locator('.view[data-tab="dic"]')).toBeVisible();
  await expect(page.locator('.dx-qa')).toHaveValue('graça');
  await expect(page.locator('.dx-allres .res button').first()).toBeVisible();
});

test('Estudo da passagem: Atos 16 liga pessoas, lugares, acontecimentos e palavras originais', async ({ page }) => {
  await abrir(page);
  await irEstudos(page);
  await page.locator('#esQ').fill('Atos 16:11-15');
  await page.locator('#esRes [data-es="psg"]').click();
  await expect(page.locator('.es-ref')).toHaveText('Atos 16:11-15');
  const psg = page.locator('#esPsg');
  await expect(psg.locator('[data-es="p"]', { hasText: 'Lídia' })).toBeVisible();
  await expect(psg.locator('[data-es="l"]', { hasText: 'Filipos' })).toBeVisible();
  await expect(psg.locator('[data-es="e"]', { hasText: 'Conversão de Lídia' })).toBeVisible();
  await expect(psg.locator('.es-w').first()).toBeVisible();
  // ficha da pessoa e ligação para outro acontecimento
  await psg.locator('[data-es="p"]', { hasText: 'Lídia' }).click();
  const sh = page.locator('.sheet .es-sheet');
  await expect(sh.locator('.sd-name')).toHaveText('Lídia');
  await sh.locator('[data-es="e"]', { hasText: 'Conversão de Lídia' }).click();
  await expect(page.locator('.sheet .es-sheet').last().locator('.sd-name')).toHaveText('Conversão de Lídia');
  // e de volta a uma passagem
  await page.locator('.sheet .es-sheet').last().locator('[data-es="psg"]').click();
  await expect(page.locator('.es-ref')).toHaveText('Atos 16:13-15');
  // próximo capítulo
  await page.locator('[data-es="pc"][data-d="1"]').click();
  await expect(page.locator('.es-ref')).toHaveText('Atos 17');
});

test('Bíblia: «Estudar o capítulo» e «Estudar» na seleção abrem o Estudo da passagem', async ({ page }) => {
  await abrir(page);
  await barra(page).locator('[data-k="bible"]').click();
  await expect(page.locator('.vs').first()).toBeVisible({ timeout: 15000 });
  await page.locator('[data-es="studyCh"]').click();
  await expect(page.locator('.view[data-tab="psg"]')).toBeVisible();
  const ref = await page.locator('.es-ref').textContent();
  await barra(page).locator('[data-k="bible"]').click();
  await page.locator('.vs[data-v="3"]').click();
  await page.locator('.vbar [data-es="studySel"]').click();
  await expect(page.locator('.es-ref')).toHaveText(ref.trim() + ':3');
});

test('Levar para o sermão: o resumo do estudo entra num sermão existente', async ({ page }) => {
  await abrir(page);
  await page.evaluate(() => mpEst.openPsg(43, 16, 14, 14));
  await expect(page.locator('#esPsg [data-es="p"]').first()).toBeVisible();
  await page.locator('[data-es="serm"]').click();
  await page.locator('[data-cs="a"]').click();
  await expect(page.locator('#ed')).toContainText('Estudo de Atos 16:14');
  await expect(page.locator('#ed')).toContainText('Lídia');
});

test('Biblioteca: personagens, livros e linha do tempo com datas aproximadas', async ({ page }) => {
  await abrir(page);
  await irEstudos(page);
  await page.locator('.es-card[data-es="area"]').nth(3).click();
  await page.locator('.es-card[data-v="people"]').click();
  await page.locator('#esPq').fill('Moisés');
  await expect(page.locator('#esLib .es-row').first()).toContainText('Moisés');
  await page.locator('.es-crumb').click();
  await page.locator('.es-card[data-v="books"]').click();
  await page.locator('.es-bk', { hasText: 'Rute' }).click();
  await expect(page.locator('.es-c')).toHaveCount(4);
  await page.locator('.es-crumb').click();
  await page.locator('.es-crumb').click();
  await page.locator('.es-card[data-v="time"]').click();
  await expect(page.locator('.es-tlh').first()).toHaveText('Origens');
  await expect(page.locator('.es-tli', { hasText: 'Êxodo do Egito' })).toBeVisible();
  await page.locator('[data-es="per"][data-p="9"]').click();
  await expect(page.locator('.es-tlh')).toHaveText(['Vida de Jesus']);
});

test('Espanhol com «usted» e tema escuro', async ({ page }) => {
  await abrir(page, { lang: 'es', theme: 'dark' });
  await irEstudos(page);
  await expect(page.locator('h1')).toHaveText('Central de Estudios Bíblicos');
  await expect(page.locator('.es-reading')).toContainText('Estudie lo que está leyendo');
  await page.locator('#esQ').fill('Hechos 16');
  await page.locator('#esRes [data-es="psg"]').click();
  await expect(page.locator('#esPsg [data-es="p"]', { hasText: 'Pablo' })).toBeVisible();
  await expect(page.locator('.es-words + p, .es-words ~ .dx-sm').first()).toContainText('Toque una palabra');
  expect(await page.evaluate(() => document.documentElement.dataset.mode)).toBe('dark');
});
