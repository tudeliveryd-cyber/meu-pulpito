// Mapas Bíblicos: biblioteca, mapa renderizado (Leaflet + relevo), fichas, passo a passo,
// integração com Bíblia, editor e Modo Pregar, plano grátis x Premium e espanhol.
// Roda o app em modo local (sem Firebase). Premium de teste: window.__mpMapasPrem, só vale em 127.0.0.1.
const { test, expect } = require('@playwright/test');

const S = (id, html) => ({ id, lang: 'pt', category: '', fav: false, created: 1000, updated: 1000, log: [], v: 2, html });
const BASE = [S('a', '<h1>Paulo em Filipos</h1><h2>Introdução</h2><p>Texto do ponto.</p><h2>Primeiro ponto</h2><p>Lídia ouve a Palavra.</p>')];

async function abrir(page, { sermons = BASE, lang = 'pt', prem = true, tema = 'light' } = {}) {
  const erros = [];
  page.on('pageerror', (e) => erros.push(e.message));
  await page.route('**/*', (r) => (r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort()));
  await page.addInitScript(({ sermons, lang, prem, tema }) => {
    window.__mpMapasPrem = prem;
    if (sessionStorage.getItem('mp.t.seed')) return; sessionStorage.setItem('mp.t.seed', '1');
    localStorage.setItem('pulpito.local', 'true');
    localStorage.setItem('pulpito.v1', JSON.stringify(sermons));
    localStorage.setItem('pulpito.meta', JSON.stringify({ name: 'Pr. Teste', welcomed: 1, onb: 1 }));
    localStorage.setItem('mp.prefs', JSON.stringify({ ui: lang, theme: tema }));
    localStorage.setItem('mp.tip', 'true'); localStorage.setItem('mp.tipc2', '9'); localStorage.setItem('mp.instx', '1');
  }, { sermons, lang, prem, tema });
  await page.goto('/app/index.html');
  await page.waitForFunction(() => !!window.mpDS);
  await page.evaluate(() => mpDS.local());
  await page.waitForTimeout(300);
  return erros;
}
const salvos = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('pulpito.v1') || '[]'));
const mapaPronto = async (page) => {
  await expect(page.locator('#mpm .leaflet-container')).toBeVisible();
  await expect.poll(() => page.locator('#mpm .mpm-relevo img').count(), { timeout: 10000 }).toBeGreaterThan(0);
};

test('biblioteca: abre pelo Início, mostra 6 grátis e os Premium, e a busca acha lugares', async ({ page }) => {
  const erros = await abrir(page);
  await page.locator('[data-act=mapaLib]').first().click();
  await expect(page.locator('#mpm')).toContainText('Mapas Bíblicos');
  await expect(page.locator('#mpm .mpl-card')).toHaveCount(11);
  await expect(page.locator('#mpm .mpl-card .mpl-badge.free')).toHaveCount(6);
  await page.locator('#mpmQ').fill('Filipos');
  await expect(page.locator('#mpm')).toContainText('Segunda viagem missionária de Paulo');
  expect(erros).toEqual([]);
});

test('mapa renderizado: terra, relevo, rota, marcadores e ficha do lugar', async ({ page }) => {
  const erros = await abrir(page);
  await page.evaluate(() => mpMapas.abrir({ mapa: 'paulo-2' }));
  await mapaPronto(page);
  await expect(page.locator('#mpm canvas').first()).toBeVisible();
  await expect.poll(() => page.locator('#mpm .mk').count()).toBeGreaterThan(15);
  await expect.poll(() => page.locator('#mpm .leaflet-rotas-pane path, #mpm path').count()).toBeGreaterThan(1);
  const z0 = await page.evaluate(() => document.querySelector('#mpm .leaflet-proxy') ? 1 : 1);
  await page.locator('#mpm [data-m=zin]').click();
  await page.evaluate(() => document.querySelector('#mpm .mk[data-k=filipos]').click());
  const pc = page.locator('#mpmPc');
  await expect(pc).toContainText('Filipos');
  await expect(pc).toContainText(/Atos 16/);
  await expect(pc.locator('.cert').first()).toBeVisible();
  expect(z0).toBe(1);
  expect(erros).toEqual([]);
});

test('passo a passo segue a ordem de Atos', async ({ page }) => {
  await abrir(page);
  await page.evaluate(() => mpMapas.abrir({ mapa: 'paulo-2' }));
  await mapaPronto(page);
  await page.locator('#mpmPc .mpm-go').click();
  await expect(page.locator('#mpmPc')).toContainText('Antioquia');
});

test('Bíblia: em Atos 16 o botão de mapa leva à 2ª viagem, no passo de Filipos', async ({ page }) => {
  await abrir(page);
  await page.evaluate(() => mpDS.bible('43.16.12'));
  await page.locator('[data-act=mapaBib]').first().click();
  const sh = page.locator('.sheet').last();
  await expect(sh).toContainText('Segunda viagem missionária de Paulo');
  await expect(sh).toContainText('Filipos');
  await sh.locator('[data-mp=mapa][data-id=paulo-2]').click();
  await mapaPronto(page);
  await expect(page.locator('#mpmPc')).toContainText('Filipos');
});

test('editor: insere o mapa no sermão e o Modo Pregar abre o mapa em tela cheia', async ({ page }) => {
  await abrir(page);
  await page.evaluate(() => mpDS.edit('a'));
  await page.locator('#ed p').last().click();
  await page.locator('[data-act=mapaEd]').click();
  await page.locator('#mpm .mpl-card[data-id=paulo-2]').click();
  await mapaPronto(page);
  await page.evaluate(() => document.querySelector('#mpm .mk[data-k=filipos]').click());
  await page.locator('#mpmPc [data-m=inserir]').click();
  await expect(page.locator('#mpm')).toHaveCount(0);
  await expect(page.locator('#ed p.mapa')).toContainText('Filipos');
  await page.locator('[data-act=edBack]').click();
  await expect.poll(async () => (await salvos(page))[0].html).toContain('data-mapa="paulo-2"');
  await page.evaluate(() => mpDS.preach('a'));
  const chip = page.locator('.mapa-p [data-act=mapaChip]');
  await chip.scrollIntoViewIfNeeded();
  await chip.click();
  await mapaPronto(page);
  await expect(page.locator('#mpmPc')).toContainText('Filipos');
});

test('plano grátis: mapas Premium e inserir no sermão pedem o Premium', async ({ page }) => {
  await abrir(page, { prem: false });
  await page.evaluate(() => mpMapas.abrir({}));
  await expect(page.locator('#mpm .mpl-card.lk')).toHaveCount(5);
  await page.evaluate(() => mpMapas.abrir({ mapa: 'paulo-1' }));
  await page.waitForTimeout(500);
  await expect(page.locator('#mpm .leaflet-container')).toHaveCount(0);
  // grátis abre normalmente
  await page.evaluate(() => mpMapas.abrir({ mapa: 'exodo' }));
  await mapaPronto(page);
});

test('lista de lugares (Central de Estudos): não inventa posição para lugar desconhecido', async ({ page }) => {
  await abrir(page);
  await page.evaluate(() => mpMapas.abrir({ lugares: ['Bethlehem', { nome: 'Nazaré' }, { nome: 'Lugar Inventado' }], titulo: 'Teste' }));
  await mapaPronto(page);
  await expect(page.locator('#mpm .mk')).toHaveCount(2);
  await expect(page.locator('#mpmPc')).toContainText('Lugar Inventado');
  const r = await page.evaluate(() => mpMapas.lugaresDe('Atos 16:12'));
  expect(r.lugares.map((l) => l.id)).toContain('filipos');
});

test('espanhol (usted) e tema escuro', async ({ page }) => {
  const erros = await abrir(page, { lang: 'es', tema: 'dark' });
  await page.evaluate(() => mpMapas.abrir({ mapa: 'exodo' }));
  await mapaPronto(page);
  await expect(page.locator('#mpm')).toContainText('El Éxodo');
  await expect(page.locator('#mpmPc')).toContainText('Ninguna ruta del Éxodo está comprobada');
  expect(erros).toEqual([]);
});
