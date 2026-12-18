// Bíblia cronológica (plano de leitura) e «Como a Bíblia foi escrita» (Central). Modo local, sem Firebase.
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
async function pronto(page) {
  await page.waitForFunction(() => !!window.mpDS);
  await page.evaluate(() => { mpDS.local(); }); await page.waitForTimeout(200);
  await page.waitForTimeout(300);
}
async function abrir(page) { await semear(page); await page.goto('/app/index.html'); await pronto(page); }
async function recarregar(page) {
  await page.evaluate(() => sessionStorage.removeItem('mp.t.seed'));
  await page.reload(); await pronto(page);
}
const fs = require('fs'), path = require('path');
const CHN = [50,40,27,36,34,24,21,4,31,24,22,25,29,36,10,13,10,42,150,31,12,8,66,52,5,48,12,14,3,9,1,4,7,3,3,3,2,14,4,28,16,24,21,28,16,16,13,6,6,4,4,5,3,6,4,3,1,13,5,5,3,5,1,1,1,22];
const fonte = () => { const d = path.join(__dirname, '../../app'); const f = fs.readdirSync(d).find((x) => /^ap.\.js$/.test(x)); return fs.readFileSync(path.join(d, f), 'utf8'); };

test('Bíblia cronológica: todos os 1.189 capítulos, cada um uma vez', async () => {
  const m = fonte().match(/const RPLANS=(\{.*\});\n/);
  expect(m).toBeTruthy();
  const P = eval('(' + m[1] + ')');
  expect(P.cr.days).toBe(365);
  const vistos = new Set();
  for (const [b, a, z] of P.cr.seq) for (let c = a; c <= z; c++) { expect(c).toBeLessThanOrEqual(CHN[b]); expect(vistos.has(b + ':' + c)).toBe(false); vistos.add(b + ':' + c); }
  expect(vistos.size).toBe(1189);
  // marcos da ordem: Jó logo depois de Gênesis 11, Atos antes das cartas, Apocalipse no fim
  const ordem = P.cr.seq.map((x) => x[0]);
  expect(ordem.slice(0, 3)).toEqual([0, 17, 0]);
  expect(ordem[ordem.length - 1]).toBe(65);
});

test('Bíblia cronológica: escolher o plano mostra a leitura do dia', async ({ page }) => {
  const erros = []; page.on('pageerror', (e) => erros.push(e.message));
  await abrir(page);
  await page.evaluate(() => { const b = document.createElement('button'); b.dataset.act = 'rpOpen'; document.querySelector('.view').appendChild(b); b.click(); });
  const op = page.locator('[data-rp=cr]');
  await expect(op).toContainText('Bíblia cronológica');
  await op.click(); await page.waitForTimeout(500);
  const meta = await page.evaluate(() => JSON.parse(localStorage.getItem('pulpito.meta')));
  expect(meta.rp.k).toBe('cr');
  await expect(page.locator('.view')).toContainText('Gênesis 1');
  expect(erros).toEqual([]);
});

test('Como a Bíblia foi escrita: 66 livros em 7 épocas, cada um abre a ficha e volta', async ({ page }) => {
  const erros = []; page.on('pageerror', (e) => erros.push(e.message));
  await abrir(page);
  await page.evaluate(() => mpDS.go('est'));
  const card = page.locator('[data-es=tool]', { hasText: 'Como a Bíblia foi escrita' });
  await expect(card).toBeVisible({ timeout: 10000 });
  await card.click();
  await expect(page.locator('.es-writ')).toHaveCount(7);
  await expect(page.locator('.es-wi')).toHaveCount(66);
  const bs = await page.locator('.es-wi').evaluateAll((x) => x.map((b) => +b.dataset.b));
  expect(new Set(bs).size).toBe(66);
  for (const b of await page.locator('.es-wi').all()) { const r = await b.boundingBox(); expect(r.height).toBeGreaterThanOrEqual(44); }
  await page.locator('.es-wi', { hasText: 'Gálatas' }).click();
  await expect(page.locator('.view h1.h')).toHaveText('Gálatas');
  await expect(page.locator('#esBkIntro')).toContainText('Paulo', { timeout: 10000 });
  await page.locator('.es-crumb').first().click();
  await expect(page.locator('.view h1.h')).toHaveText('Como a Bíblia foi escrita');
  // o voltar leva de novo à Central, onde está a única entrada desta ferramenta
  await page.locator('.es-crumb').first().click();
  await expect(page.locator('[data-es=tool]', { hasText: 'Como a Bíblia foi escrita' })).toBeVisible();
  expect(erros).toEqual([]);
});
