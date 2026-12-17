// Funções principais continuam funcionando com o novo visual (Design System v3).
// Roda o app de verdade em modo local: nada toca o Firebase nem dados reais.
const { test, expect } = require('@playwright/test');

const S1 = { id: 's1', lang: 'pt', category: '', fav: false, created: 1, updated: 2, log: [], v: 2,
  html: '<h1>O Senhor é o meu pastor</h1><blockquote data-ref="Salmos 23:1-2"></blockquote><h2>Introdução</h2><p>Abertura.</p><h2>Ele me guia</h2><p>' + 'Texto do ponto. '.repeat(40) + '</p><h2>Ele me consola</h2><p>' + 'Mais texto. '.repeat(60) + '</p><h2>Conclusão</h2><p>Apelo.</p>' };

async function abrir(page, { lang = 'pt', sermons = [S1], theme = 'auto' } = {}) {
  await page.route('**/*', (r) => (r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort()));
  await page.addInitScript(({ lang, sermons, theme }) => {
    if (sessionStorage.getItem('mp.t.seed')) return; sessionStorage.setItem('mp.t.seed', '1');
    localStorage.setItem('pulpito.local', 'true');
    localStorage.setItem('pulpito.v1', JSON.stringify(sermons));
    localStorage.setItem('pulpito.meta', JSON.stringify({ name: 'Pr. Teste', welcomed: 1, onb: 1 }));
    localStorage.setItem('mp.prefs', JSON.stringify({ ui: lang, theme }));
    localStorage.setItem('mp.tip', 'true'); localStorage.setItem('mp.tipc2', '9');
  }, { lang, sermons, theme });
  await page.goto('/app/index.html');
  await page.waitForFunction(() => !!window.mpDS);
  await page.evaluate(() => mpDS.local());
  await page.waitForTimeout(300);
}
const salvos = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('pulpito.v1') || '[]'));

test('traduções: português e espanhol têm as mesmas chaves', async ({ page }) => {
  await abrir(page);
  const k = await page.evaluate(() => mpDS.i18n());
  const soPt = k.pt.filter((x) => !k.es.includes(x)), soEs = k.es.filter((x) => !k.pt.includes(x));
  expect({ soPt, soEs }).toEqual({ soPt: [], soEs: [] });
});

test('criar sermão: escreve, salva sozinho e aparece na lista', async ({ page }) => {
  await abrir(page, { sermons: [] });
  await page.evaluate(() => mpDS.newSermon());
  const ed = page.locator('#ed');
  await page.waitForTimeout(600); // o editor termina de montar (modelos, barra) antes de digitar
  await ed.click();
  await expect(ed).toBeFocused();
  await page.keyboard.type('Sermão criado no teste');
  await expect(ed).toContainText('Sermão criado no teste');
  await page.keyboard.press('Enter');
  await page.keyboard.type('Primeira linha do texto.');
  await page.locator('[data-act=edBack]').click();
  await expect.poll(async () => (await salvos(page)).length).toBe(1);
  expect((await salvos(page))[0].html).toContain('Sermão criado no teste');
  await page.evaluate(() => mpDS.go('list'));
  await expect(page.locator('.sm-card').first()).toContainText('Sermão criado no teste');
});

test('editar sermão: o texto novo fica salvo', async ({ page }) => {
  await abrir(page);
  await page.evaluate(() => mpDS.edit('s1'));
  await page.locator('#ed p').first().click();
  await page.keyboard.press('End');
  await page.keyboard.type(' Frase nova do teste.');
  await page.locator('[data-act=edBack]').click();
  await expect.poll(async () => (await salvos(page))[0].html).toContain('Frase nova do teste.');
});

test('excluir sermão: vai para a lixeira, sem apagar de vez', async ({ page }) => {
  await abrir(page);
  await page.evaluate(() => mpDS.go('list'));
  await page.locator('.sm-card [data-act=menu]').first().click();
  await page.locator('.sheet [data-act=delAsk]').click();
  await page.locator('#dYes').click();
  await expect.poll(async () => !!(await salvos(page))[0].deleted).toBe(true);
  await expect(page.locator('.sm-card')).toHaveCount(0);
});

test('agenda: marcar uma pregação', async ({ page }) => {
  await abrir(page);
  await page.evaluate(() => mpDS.go('agenda'));
  await page.locator('[data-act=evNew]').click();
  await page.locator('#evOk').click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('pulpito.agenda') || '[]').length)).toBe(1);
});

test('Modo Pregar: avança por parte, marca o ponto atual e guarda onde parou', async ({ page }) => {
  await abrir(page);
  await page.evaluate(() => mpDS.preach('s1'));
  await expect(page.locator('#pg')).toBeVisible();
  await expect(page.locator('.pg-prog b')).toHaveCount(4);
  await page.locator('[data-act=pgNext]').click();
  await page.waitForTimeout(900);
  await page.locator('[data-act=pgNext]').click();
  await page.waitForTimeout(900);
  await expect(page.locator('.pg-text h2.cur')).toHaveCount(1);
  expect(await page.locator('#pgScroll').evaluate((e) => e.scrollTop)).toBeGreaterThan(50);
  await page.waitForTimeout(800);
  const pos = await page.evaluate(() => JSON.parse(localStorage.getItem('mp.pos') || '{}'));
  expect(pos.s1 && pos.s1.top).toBeGreaterThan(50);
  // no modo limpo os botões de cima aparecem depois de um toque no meio da tela
  const box = await page.locator('#pgScroll').boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await page.locator('[data-act=pgSet]').click();
  await page.locator('#psLong').click();
  await expect(page.locator('#pg')).toHaveClass(/sepia/);
});

test('tema: escuro, claro e automático ficam salvos', async ({ page }) => {
  await abrir(page);
  await page.evaluate(() => mpDS.go('profile'));
  await page.locator('[data-act=pTheme][data-v=dark]').click();
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
  expect((await page.evaluate(() => JSON.parse(localStorage.getItem('mp.prefs')))).theme).toBe('dark');
  await page.locator('[data-act=pTheme][data-v=auto]').click();
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'light');
});

test('espanhol: a navegação não mistura português', async ({ page }) => {
  await abrir(page, { lang: 'es' });
  const nav = await page.locator('#nav').innerText();
  expect(nav).toMatch(/Inicio/);
  expect(nav).not.toMatch(/Início|Sermões|Configurações/);
});

test('sem internet: editar continua salvando no aparelho', async ({ page, context }) => {
  await abrir(page);
  await context.setOffline(true);
  await page.evaluate(() => mpDS.edit('s1'));
  await page.locator('#ed p').first().click();
  await page.keyboard.press('End');
  await page.keyboard.type(' Escrito sem internet.');
  await page.locator('[data-act=edBack]').click();
  await expect.poll(async () => (await salvos(page))[0].html).toContain('Escrito sem internet.');
  await context.setOffline(false);
});
