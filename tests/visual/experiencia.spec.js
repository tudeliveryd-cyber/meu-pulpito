// Fase 2 · experiência: Início, organizar pontos, navegação no Pregar, ordenar sermões e aviso sem internet.
// Roda o app de verdade em modo local: nada toca o Firebase nem dados reais.
const { test, expect } = require('@playwright/test');

const corpo = (pts) => pts.map((p) => `<h2>${p}</h2><p>${'Texto do ponto. '.repeat(30)}</p>`).join('');
const S = (id, title, upd, extra) => Object.assign({ id, lang: 'pt', category: '', fav: false, created: upd, updated: upd, log: [], v: 2,
  html: `<h1>${title}</h1>${corpo(['Introdução', 'Primeiro ponto', 'Segundo ponto', 'Conclusão'])}` }, extra || {});
const BASE = [S('a', 'Zacarias e a visão', 1000), S('b', 'Amor que não falha', 3000), S('c', 'Mateus e o chamado', 2000)];
const dia = (n) => new Date(Date.now() + 864e5 * n).toISOString().slice(0, 10);

async function abrir(page, { sermons = BASE, agenda = [], lang = 'pt' } = {}) {
  await page.route('**/*', (r) => (r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort()));
  await page.addInitScript(({ sermons, agenda, lang }) => {
    if (sessionStorage.getItem('mp.t.seed')) return; sessionStorage.setItem('mp.t.seed', '1');
    localStorage.setItem('pulpito.local', 'true');
    localStorage.setItem('pulpito.v1', JSON.stringify(sermons));
    localStorage.setItem('pulpito.agenda', JSON.stringify(agenda));
    localStorage.setItem('pulpito.meta', JSON.stringify({ name: 'Pr. Teste', welcomed: 1, onb: 1 }));
    localStorage.setItem('mp.prefs', JSON.stringify({ ui: lang, theme: 'auto' }));
    localStorage.setItem('mp.tip', 'true'); localStorage.setItem('mp.tipc2', '9'); localStorage.setItem('mp.instx', '1');
  }, { sermons, agenda, lang });
  await page.goto('/app/index.html');
  await page.waitForFunction(() => !!window.mpDS);
  await page.evaluate(() => mpDS.local());
  await page.waitForTimeout(300);
}
const salvos = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('pulpito.v1') || '[]'));

test('Início: continuar o último sermão editado abre o editor', async ({ page }) => {
  await abrir(page);
  const c = page.locator('.nextp.cont');
  await expect(c).toContainText('Continuar de onde parou');
  await expect(c).toContainText('Amor que não falha');
  // o mesmo sermão não se repete nos Recentes
  await expect(page.locator('.mini[data-id="b"]')).toHaveCount(0);
  await c.getByRole('button', { name: 'Continuar' }).click();
  await expect(page.locator('#ed h1')).toHaveText('Amor que não falha');
});

test('Início: pregação em andamento aparece para retomar', async ({ page }) => {
  await abrir(page);
  await page.evaluate(() => { localStorage.setItem('mp.resume', JSON.stringify({ id: 'c', top: 0, tSec: 30, at: Date.now() })); mpDS.go('home'); });
  const c = page.locator('.nextp.cont');
  await expect(c).toContainText('Pregação em andamento');
  await expect(c).toContainText('Mateus e o chamado');
  await expect(c.getByRole('button', { name: 'Retomar' })).toBeVisible();
});

test('Início: próximas pregações e agenda vazia', async ({ page }) => {
  await abrir(page, { agenda: [{ id: 'e1', date: dia(15), time: '19:00', place: 'sede', type: 'Culto', sermonId: '' }] });
  const up = page.locator('.h-sec').filter({ hasText: 'Próximas pregações' });
  await expect(up).toContainText('Sem sermão');
  await page.evaluate(() => { localStorage.setItem('pulpito.agenda', '[]'); });
  await page.reload(); await page.waitForFunction(() => !!window.mpDS); await page.evaluate(() => mpDS.local()); await page.waitForTimeout(300);
  await expect(page.locator('.up-empty')).toContainText('Nenhuma pregação marcada');
});

test('Início: atalhos levam à Biblioteca e às Séries', async ({ page }) => {
  await abrir(page);
  await page.locator('.scut [data-act=lib]').click();
  await expect(page.locator('h1.h')).toHaveText('Biblioteca');
  await page.evaluate(() => mpDS.go('home'));
  await page.locator('.scut [data-act=ser]').click();
  await expect(page.locator('.chip[data-f=ser]')).toHaveAttribute('aria-pressed', 'true');
});

test('Editor: duplicar um ponto e ir até ele', async ({ page }) => {
  await abrir(page);
  await page.evaluate(() => mpDS.edit('a'));
  await page.waitForTimeout(500);
  await page.locator('[data-act=edMetaMore]').click();
  await page.locator('[data-act=edOrg]').click();
  const linhas = page.locator('.org-row');
  await expect(linhas).toHaveCount(4);
  await linhas.nth(1).locator('[data-o=dup]').click();
  await expect(linhas).toHaveCount(5);
  await expect(page.locator('#ed h2')).toHaveCount(5);
  await linhas.nth(3).locator('[data-o=go]').click();
  await expect(page.locator('.org-row')).toHaveCount(0);
  await page.waitForTimeout(2200);
  const a = (await salvos(page)).find((x) => x.id === 'a');
  expect((a.html.match(/Primeiro ponto/g) || []).length).toBe(2);
});

test('Pregar: botão mostra o próximo ponto e o índice marca a posição', async ({ page }) => {
  await abrir(page);
  await page.evaluate(() => mpDS.preach('a'));
  await page.waitForTimeout(700);
  await expect(page.locator('#pgNextL')).toContainText('Primeiro ponto');
  await page.locator('.pg-bot .next').click();
  await page.waitForTimeout(900);
  await expect(page.locator('#pgNextL')).toContainText('Segundo ponto');
  await page.evaluate(() => { document.getElementById('pg').classList.add('show'); });
  await page.locator('[data-act=pgIdx]').click();
  await expect(page.locator('.pg-ix.cur')).toContainText('Primeiro ponto');
  await expect(page.locator('.pg-ix.cur .ix-now')).toHaveText('Agora');
});

test('Sermões: ordenar por título e limpar filtros', async ({ page }) => {
  await abrir(page);
  await page.evaluate(() => mpDS.go('list'));
  await page.locator('.l-sort select').selectOption('title');
  await expect(page.locator('.sm-card .ti').first()).toHaveText('Amor que não falha');
  await expect(page.locator('.sm-card .ti').last()).toHaveText('Zacarias e a visão');
  expect(await page.evaluate(() => localStorage.getItem('mp.sort'))).toContain('title');
  await page.locator('#lq').fill('nada que exista');
  await page.waitForTimeout(400);
  await page.locator('.empty [data-act=lClear]').click();
  await expect(page.locator('.sm-card')).toHaveCount(3);
});

test('Sem internet: aviso aparece e some quando a conexão volta', async ({ page }) => {
  await abrir(page);
  await page.context().setOffline(true);
  await page.evaluate(() => dispatchEvent(new Event('offline')));
  await expect(page.locator('#netBar')).toContainText('Sem internet');
  await page.context().setOffline(false);
  await page.evaluate(() => dispatchEvent(new Event('online')));
  await expect(page.locator('#netBar')).toContainText('Conexão de volta');
  await expect(page.locator('#netBar')).toHaveCount(0, { timeout: 6000 });
});

test('referências: Isaías é reconhecido e não vira 1 Samuel', async ({ page }) => {
  await abrir(page);
  const r = await page.evaluate(() => ['Isaías 53:5', 'Is 53', 'Isaias 9:6-7', 'I Samuel 3:10', '1 Samuel 17', 'Hechos 16:9'].map((x) => { const p = mpDS.ref(x); return p && [p.b, p.ch]; }));
  expect(r).toEqual([[22, 53], [22, 53], [22, 9], [8, 3], [8, 17], [43, 16]]);
});
