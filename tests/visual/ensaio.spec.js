// B5: Ensaio com retorno, aberto pelo menu do Editor. Relógio simulado: tempos exatos por parte.
// O Modo Pregar não muda (os testes dele seguem iguais). Modo local: nada toca o Firebase nem dados reais.
const { test, expect } = require('@playwright/test');

const HTML = '<h1>A fé que vence</h1><p>Uma abertura curta com algumas palavras para começar.</p>' +
  '<h2>Introdução</h2><p>' + 'palavra '.repeat(120) + '</p>' +
  '<h2>1. A fé ouve</h2><p>' + 'texto '.repeat(260) + '</p><p class="nt">@ lembrete que não é falado</p>' +
  '<h2>2. A fé obedece</h2><p>' + 'texto '.repeat(130) + '</p>' +
  '<h2>Conclusão</h2><p>' + 'apelo '.repeat(60) + '</p>';
const SER = { id: 'a', lang: 'pt', category: '', fav: false, created: 1, updated: 5, log: [], v: 2, html: HTML, info: { dur: 10 } };

async function abrir(page, lang = 'pt') {
  await page.clock.install({ time: new Date('2026-12-18T10:00:00') });
  await page.route('**/*', (r) => (r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort()));
  await page.addInitScript(({ lang, SER }) => {
    if (sessionStorage.getItem('mp.t.seed')) return; sessionStorage.setItem('mp.t.seed', '1');
    localStorage.setItem('pulpito.local', 'true');
    localStorage.setItem('pulpito.v1', JSON.stringify([Object.assign({}, SER, { lang })]));
    localStorage.setItem('pulpito.agenda', '[]');
    localStorage.setItem('pulpito.meta', JSON.stringify({ name: 'Pr. Teste', welcomed: 1, onb: 1 }));
    localStorage.setItem('mp.prefs', JSON.stringify({ ui: lang, theme: 'auto' }));
    localStorage.setItem('mp.tip', 'true'); localStorage.setItem('mp.tipc2', '9'); localStorage.setItem('mp.instx', '1');
  }, { lang, SER });
  await page.goto('/app/index.html');
  await page.waitForFunction(() => !!window.mpDS);
  await page.evaluate(() => mpDS.local());
  await page.clock.pauseAt(new Date('2026-12-18T10:10:00')); // relógio parado: só anda com runFor
  await page.clock.runFor(400);
  await page.evaluate(() => mpDS.edit('a'));
  await expect(page.locator('#ed')).toBeVisible();
}
const ens = (page) => page.locator('#ens');

test('Ensaio: abre pelo menu do Editor, mostra partes, palavras e estimativa', async ({ page }) => {
  const erros = []; page.on('pageerror', (e) => erros.push(e.message));
  await abrir(page);
  await page.locator('[data-act=edMenu]').click();
  await page.locator('[data-act=ensOpen]').click();
  await expect(ens(page).locator('.ens-ti')).toHaveText('A fé que vence');
  await expect(ens(page).locator('.ens-pl .ens-pr > span')).toHaveText(['Abertura', 'Introdução', '1. A fé ouve', '2. A fé obedece', 'Conclusão']);
  // palavras do texto da parte; o lembrete pessoal não conta
  await expect(ens(page).locator('.ens-pl .ens-pr').nth(2)).toContainText('260 palavras');
  await expect(ens(page).locator('.ens-sum')).toContainText('10 min');
  expect(erros).toEqual([]);
});

test('Ensaio: tempo de cada parte com erro menor que 1 s, ritmo e parte longa', async ({ page }) => {
  await abrir(page);
  await page.locator('[data-act=edMenu]').click();
  await page.locator('[data-act=ensOpen]').click();
  await ens(page).locator('[data-ens=start]').click();
  const tempos = [20, 60, 240, 70, 30]; // segundos de cada parte
  for (let i = 0; i < tempos.length; i++) {
    await expect(ens(page).locator('.ens-k')).toHaveText(`Parte ${i + 1} de 5`);
    await page.clock.runFor(tempos[i] * 1000);
    await ens(page).locator(i === tempos.length - 1 ? '[data-ens=end]' : '[data-ens=next]').click();
  }
  const linhas = ens(page).locator('.ens-res .ens-pr');
  await expect(linhas).toHaveCount(5);
  const mm = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  for (let i = 0; i < 5; i++) await expect(linhas.nth(i).locator('small')).toContainText(mm(tempos[i]));
  // palavras por minuto pelo texto da parte: 260 palavras em 4 min = 65/min
  await expect(linhas.nth(2).locator('small')).toContainText('65 palavras/min');
  await expect(linhas.nth(2)).toContainText('Longa');
  await expect(linhas.nth(1)).not.toContainText('Longa');
  await expect(ens(page).locator('.ens-sum')).toContainText('07:00');
  // resumo guardado no sermão sem mudar o texto nem a data de edição
  const s = await page.evaluate(() => JSON.parse(localStorage.getItem('pulpito.v1'))[0]);
  expect(s.ens.length).toBe(1);
  expect(s.ens[0].tot).toBe(420);
  expect(s.ens[0].p.map((p) => p[1])).toEqual(tempos);
  expect(s.updated).toBe(5);
  expect(s.html).toBe(HTML);
  // voltar ao Editor e salvar não apaga o ensaio
  await ens(page).locator('.btn[data-ens=close]').click();
  await page.locator('#ed p').first().click();
  await page.keyboard.type(' Mais.');
  await page.clock.runFor(3000);
  await page.evaluate(() => document.querySelector('[data-act=edBack]').click());
  await page.clock.runFor(500);
  const s2 = await page.evaluate(() => JSON.parse(localStorage.getItem('pulpito.v1'))[0]);
  expect(s2.ens.length).toBe(1);
});

test('Ensaio: voltar uma parte soma o tempo nela; últimos ensaios aparecem na abertura', async ({ page }) => {
  await abrir(page);
  await page.locator('[data-act=edMenu]').click();
  await page.locator('[data-act=ensOpen]').click();
  await ens(page).locator('[data-ens=start]').click();
  await page.clock.runFor(10000); await ens(page).locator('[data-ens=next]').click();
  await page.clock.runFor(5000); await ens(page).locator('[data-ens=prev]').click();
  await page.clock.runFor(5000);
  for (let i = 0; i < 4; i++) { await ens(page).locator('[data-ens=next]').first().click().catch(() => {}); }
  await ens(page).locator('[data-ens=end]').click();
  await expect(ens(page).locator('.ens-res .ens-pr').first().locator('small')).toContainText('00:15');
  await ens(page).locator('[data-ens=again]').click();
  await expect(ens(page).locator('.ens-k')).toHaveText('Parte 1 de 5');
  await page.keyboard.press('Escape');
  await page.evaluate(() => document.querySelectorAll('.ov').forEach((o) => o.click()));
  await page.locator('[data-act=edMenu]').click();
  await page.locator('[data-act=ensOpen]').click();
  await expect(ens(page)).toContainText('Últimos ensaios');
});

test('Ensaio em espanhol e Modo Pregar igual', async ({ page }) => {
  await abrir(page, 'es');
  await page.locator('[data-act=edMenu]').click();
  await expect(page.locator('[data-act=ensOpen]')).toHaveText('Ensayar la predicación');
  await page.locator('[data-act=ensOpen]').click();
  await expect(ens(page).locator('[data-ens=start]')).toHaveText('Empezar el ensayo');
  await ens(page).locator('.iconbtn[data-ens=close]').click();
  await page.locator('[data-act=edPreach]').click();
  await expect(page.locator('.pg')).toBeVisible();
  await expect(page.locator('.pg #ens')).toHaveCount(0);
});
