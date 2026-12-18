// B3: área «Hoje» no Início. Um bloco só, com linhas que só aparecem quando há dado.
// Roda o app de verdade em modo local, com dados de teste (nada toca o Firebase nem dados reais).
const { test, expect } = require('@playwright/test');

const hoje = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const SER = [{ id: 'a', lang: 'pt', category: '', fav: false, created: 1, updated: 2, log: [], v: 2, html: '<h1>Sermão do culto</h1><p>Texto.</p>' }];

async function abrir(page, { lang = 'pt', sermons = [], agenda = [], meta = {}, hist = null } = {}) {
  await page.route('**/*', (r) => (r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort()));
  await page.addInitScript(({ lang, sermons, agenda, meta, hist }) => {
    if (sessionStorage.getItem('mp.t.seed')) return; sessionStorage.setItem('mp.t.seed', '1');
    localStorage.setItem('pulpito.local', 'true');
    localStorage.setItem('pulpito.v1', JSON.stringify(sermons));
    localStorage.setItem('pulpito.agenda', JSON.stringify(agenda));
    localStorage.setItem('pulpito.meta', JSON.stringify(Object.assign({ name: 'Pr. Teste', welcomed: 1, onb: 1 }, meta)));
    localStorage.setItem('mp.prefs', JSON.stringify({ ui: lang, theme: 'auto' }));
    localStorage.setItem('mp.tip', 'true'); localStorage.setItem('mp.tipc2', '9'); localStorage.setItem('mp.instx', '1');
    if (hist) localStorage.setItem('mp.esHist', JSON.stringify(hist));
  }, { lang, sermons, agenda, meta, hist });
  await page.goto('/app/index.html');
  await page.waitForFunction(() => !!window.mpDS);
  await page.evaluate(() => mpDS.local());
  await page.waitForTimeout(300);
  await page.evaluate(() => mpDS.go('home'));
  await page.waitForTimeout(200);
}
const bloco = (page) => page.locator('.view[data-tab=home] .hj4');

test('Hoje: conta nova vê um bloco vazio simpático, sem números zerados', async ({ page }) => {
  const erros = []; page.on('pageerror', (e) => erros.push(e.message));
  await abrir(page);
  await expect(bloco(page)).toHaveCount(1);
  await expect(bloco(page).locator('.sect')).toHaveText('Hoje');
  await expect(bloco(page).locator('.hj-empty')).toContainText('Nada marcado para hoje');
  await expect(bloco(page).locator('.hj-it')).toHaveCount(0);
  expect(await bloco(page).textContent()).not.toMatch(/\b0\s*·\s*0/);
  await bloco(page).locator('[data-act=rpOpen]').click();
  await expect(page.locator('[data-rp=cr]')).toBeVisible();
  expect(erros).toEqual([]);
});

test('Hoje: leitura do dia, compromissos de hoje, aniversariantes e continuar estudo', async ({ page }) => {
  const erros = []; page.on('pageerror', (e) => erros.push(e.message));
  const td = hoje();
  await abrir(page, {
    sermons: SER,
    agenda: [
      { id: 'e1', date: td, time: '19:30', place: 'sede', type: 'Culto', sermonId: 'a' },
      { id: 'e2', date: td, time: '08:00', place: 'anexo', type: 'Oração', theme: 'Reunião de oração' },
    ],
    meta: { rp: { k: 'cr', start: td, done: [] } },
    hist: [{ k: 'psg', b: 42, c: 3, v1: 16, v2: 16 }],
  });
  await page.waitForFunction(() => !!window.mpEst);
  await page.evaluate(() => mpDS.hjBd(['Maria Souza', 'João Lima']));
  const it = bloco(page).locator('.hj-it');
  await expect(it.locator('b')).toHaveText(['Leitura do dia', /19:30/, 'Aniversariantes de hoje', 'Continuar estudo']);
  await expect(it.nth(0)).toContainText('Gênesis 1');
  await expect(it.nth(1)).toContainText('Sermão do culto');
  await expect(it.nth(2)).toContainText('Maria Souza, João Lima');
  await expect(it.nth(3)).toContainText('João 3:16');
  // o compromisso que já está no painel do alto (próxima pregação) não se repete
  await expect(bloco(page)).not.toContainText('08:00');
  await expect(page.locator('.focus4')).toContainText('08:00');
  // cada linha leva ao lugar certo
  await it.nth(0).click();
  await expect(page.locator('.view[data-tab=bible]')).toBeVisible();
  await page.evaluate(() => mpDS.go('home'));
  await bloco(page).locator('.hj-it[data-hj=es]').click();
  await expect(page.locator('.es-ref')).toHaveText('João 3:16');
  await page.evaluate(() => mpDS.go('home'));
  await bloco(page).locator('.hj-it[data-hj=ev]').click();
  await expect(page.locator('#ed')).toContainText('Sermão do culto');
  // no máximo 5 linhas; alvos de 44 px
  expect(await it.count()).toBeLessThanOrEqual(5);
  expect(erros).toEqual([]);
});

test('Hoje: leitura já marcada some; tudo do Início continua alcançável', async ({ page }) => {
  const td = hoje();
  await abrir(page, { sermons: SER, meta: { rp: { k: 'cr', start: td, done: [0] } } });
  await expect(bloco(page).locator('.hj-it[data-hj=rp]')).toHaveCount(0);
  for (const sel of ['.focus4', '.hero[data-act=new]', '.scut', '.stats', '.rec2', '.list4 [data-act=mapaLib]', '.list4 [data-k=cur]']) {
    await expect(page.locator('.view[data-tab=home] ' + sel).first()).toBeAttached();
  }
  for (const b of await bloco(page).locator('.hj-it, .hj-empty .lnk').all()) {
    const r = await b.boundingBox(); expect(r.height).toBeGreaterThanOrEqual(44);
  }
});

test('Hoje em espanhol', async ({ page }) => {
  await abrir(page, { lang: 'es', meta: { rp: { k: 'cr', start: hoje(), done: [] } } });
  await expect(bloco(page).locator('.sect')).toHaveText('Hoy');
  await expect(bloco(page).locator('.hj-it b').first()).toHaveText('Lectura del día');
  await expect(bloco(page).locator('.hj-it').first()).toContainText('Génesis 1');
});

const fs = require('fs');
let AXE = null;
try { AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'); } catch (e) { /* sem axe-core: pula */ }
for (const theme of ['light', 'dark']) {
  test(`Hoje: contraste (${theme})`, async ({ page }) => {
    test.skip(!AXE, 'axe-core não instalado');
    await abrir(page, { sermons: SER, meta: { rp: { k: 'cr', start: hoje(), done: [] } }, hist: [{ k: 'psg', b: 42, c: 3 }] });
    await page.evaluate((m) => mpDS.theme(m), theme);
    await page.waitForTimeout(800);
    await page.addScriptTag({ content: AXE });
    const v = await page.evaluate(async () => { const x = await axe.run({ include: [['.hj4']] }, { runOnly: ['color-contrast'] }); return x.violations.flatMap((v) => v.nodes.map((n) => n.target.join(' '))); });
    expect(v).toEqual([]);
  });
}
