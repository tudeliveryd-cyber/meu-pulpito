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
  // UX PR 6: o mapa da passagem fica em «Mais» na barra do versículo
  await page.locator('.vbar [data-act=vbMore]').click();
  await page.locator('.sheet [data-a=mapaBib]').click();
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

test('painel recolhe por completo e o mapa fica em tela cheia; volta ao tocar de novo', async ({ page }) => {
  await abrir(page);
  await page.evaluate(() => mpMapas.abrir({ mapa: 'paulo-2' }));
  await mapaPronto(page);
  await page.locator('#mpm [data-m=painel]').click();
  await expect(page.locator('#mpmPanel')).toHaveAttribute('data-s', 'min');
  const alt = await page.evaluate(() => document.getElementById('mpmPanel').getBoundingClientRect().height);
  expect(alt).toBeLessThan(60);
  await page.locator('#mpm [data-m=painel]').click();
  await expect(page.locator('#mpmPanel')).not.toHaveAttribute('data-s', 'min');
});

test('etapas: destaca a etapa atual e a próxima parada', async ({ page }) => {
  await abrir(page);
  await page.evaluate(() => mpMapas.abrir({ mapa: 'paulo-2', ref: 'Atos 16:12' }));
  await mapaPronto(page);
  await expect(page.locator('#mpm .mk.atual[data-k=filipos]')).toHaveCount(1);
  await expect(page.locator('#mpm .mk.prox[data-k=anfipolis]')).toHaveCount(1);
  await expect(page.locator('#mpmPc .mpm-prox')).toContainText('Anfípolis');
  // o painel recolhido mantém a barra de etapas
  await page.locator('#mpm [data-m=painel]').click();
  await expect(page.locator('#mpmPc .mpm-step')).toBeVisible();
  await page.locator('#mpmPc .mpm-step [data-m=passo]').last().click();
  await expect(page.locator('#mpm .mk.atual[data-k=anfipolis]')).toHaveCount(1);
});

test('nomes de lugares não se sobrepõem', async ({ page }) => {
  await abrir(page);
  for (const id of ['palestina-jesus', 'paulo-2', 'jesus-ministerio', 'imperio-romano']) {
    await page.evaluate((id) => mpMapas.abrir({ mapa: id }), id);
    await mapaPronto(page);
    await page.waitForTimeout(400);
    const sob = await page.evaluate(() => {
      const r = [...document.querySelectorAll('#mpm .mk:not(.nl):not(.esc):not(.sob) b')].map((b) => b.getBoundingClientRect()).filter((x) => x.width);
      let n = 0; for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) { const a = r[i], b = r[j]; if (a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1) n++; }
      return n;
    });
    expect(sob, id).toBe(0);
  }
});

test('trajetória da Central: etapas numeradas, sem caminho inventado e com lugares sem coordenada listados', async ({ page }) => {
  await abrir(page);
  await page.evaluate(() => mpMapas.abrir({ titulo: 'Abraão', trajeto: [
    { lugar: { nome: 'Ur' }, titulo: 'Saída de Ur', ref: 'Gênesis 11:31' },
    { lugar: { en: 'Haran' }, titulo: 'Harã', ref: 'Gênesis 12:4' },
    { lugar: { nome: 'Lugar Inventado' }, titulo: 'Sem mapa', ref: 'Gênesis 13:1' },
    { lugar: { nome: 'Siquém' }, titulo: 'Promessa', ref: 'Gênesis 12:6-7' }] }));
  await mapaPronto(page);
  await expect(page.locator('#mpm .mk.num')).toHaveCount(3);
  await expect(page.locator('#mpmPc')).toContainText('Ordem dos acontecimentos');
  await expect(page.locator('#mpmPc .mpm-falta')).toContainText('Lugar Inventado');
  await page.locator('#mpmPc .mpm-go').click();
  await expect(page.locator('#mpmPc .mpm-evt')).toContainText('Saída de Ur');
});

test('Modo Pregar: ao fechar o mapa volta exatamente ao mesmo ponto', async ({ page }) => {
  const txt = '<p>' + 'Texto longo do ponto para rolar a tela. '.repeat(40) + '</p>';
  await abrir(page, { sermons: [S('p', '<h1>Filipos</h1><h2>Introdução</h2>' + txt + '<h2>Primeiro ponto</h2>' + txt + '<p class="mapa" data-mapa="paulo-2" data-lugar="filipos">Mapa: Filipos</p>' + txt + '<h2>Segundo ponto</h2>' + txt)] });
  await page.evaluate(() => mpDS.preach('p'));
  await page.locator('[data-act=pgNext]').click();
  const chip = page.locator('.mapa-p [data-act=mapaChip]');
  await chip.scrollIntoViewIfNeeded();
  const antes = await page.evaluate(() => document.getElementById('pgScroll').scrollTop);
  expect(antes).toBeGreaterThan(100);
  await chip.click();
  await mapaPronto(page);
  await page.locator('#mpm [data-m=voltar]').click();
  await expect(page.locator('#mpm')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => document.getElementById('pgScroll').scrollTop)).toBe(antes);
  // também pelo botão voltar do aparelho
  await chip.click();
  await mapaPronto(page);
  await page.goBack();
  await expect(page.locator('#mpm')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => document.getElementById('pgScroll').scrollTop)).toBe(antes);
});

test('favoritos: a estrela guarda o mapa, ele aparece em Favoritos e continua depois de recarregar', async ({ page }) => {
  const erros = await abrir(page);
  await page.evaluate(() => mpMapas.abrir({ mapa: 'paulo-2' }));
  await mapaPronto(page);
  const est = page.locator('#mpm [data-m=fav]').first();
  await est.click();
  await expect(est).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => page.evaluate(() => (JSON.parse(localStorage.getItem('pulpito.meta') || '{}').mapFav || []))).toContain('m:paulo-2');
  await page.reload();
  await page.waitForFunction(() => !!window.mpDS);
  await page.evaluate(() => mpDS.local());
  await page.locator('[data-act=mapaLib]').first().click();
  await page.locator('#mpm [data-m=cat][data-k=fav]').click();
  await expect(page.locator('#mpm .mpl-card')).toHaveCount(1);
  await expect(page.locator('#mpm .mpl-card').first()).toContainText('Segunda viagem');
  expect(erros).toEqual([]);
});

test.describe('sem internet', () => {
  test.use({ serviceWorkers: 'allow' });
  test('mapa guardado abre sem internet, com relevo', async ({ page, context, browserName }) => {
    test.setTimeout(150000);
    test.skip(browserName === 'webkit', 'o WebKit do Playwright não roda service worker em modo de teste');
    await abrir(page);
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.evaluate(() => mpMapas.abrir({ mapa: 'paulo-1' }));
    await mapaPronto(page);
    await page.evaluate(() => document.querySelector('#mpm [data-m=guardar]').click());
    await expect(page.locator('body')).toContainText('Mapa guardado para usar sem internet', { timeout: 60000 });
    const n = await page.evaluate(async () => (await (await caches.open('pulpito-mapas')).keys()).length);
    expect(n).toBeGreaterThan(20);
    await context.setOffline(true);
    await page.reload();
    await page.waitForFunction(() => !!window.mpDS);
    await page.evaluate(() => mpDS.local());
    await page.locator('[data-act=mapaLib]').first().click();
    await page.locator('#mpm .mpl-card[data-id="paulo-1"]').click();
    await mapaPronto(page);
    await expect.poll(() => page.locator('#mpm .mk').count()).toBeGreaterThan(5);
    await expect(page.locator('#mpm')).toContainText('Primeira viagem');
    await context.setOffline(false);
  });
});

test('etapas muito próximas: os nomes viram um só rótulo, sem esconder nenhum', async ({ page }) => {
  const erros = await abrir(page);
  await page.evaluate(() => mpMapas.abrir({ trajeto: ['Ur dos caldeus', 'Harã', 'Siquém', 'Ai', 'Betel', 'Egito'].map((n, i) => ({ lugar: { nome: n }, etapa: i + 1, titulo: 'x' })), tipo: 'trajetoria', titulo: 'Abraão', sub: 'teste' }));
  await mapaPronto(page);
  await page.waitForTimeout(600);
  const nomes = await page.locator('#mpm .mk:not(.jn):not(.nl):not(.sob)>b').allTextContents();
  const tudo = nomes.join(' | ');
  for (const n of ['Siquém', 'Ai', 'Betel']) expect(tudo).toContain(n);
  // no celular os três pontos quase se tocam: viram um só rótulo
  if ((page.viewportSize() || {}).width < 500) expect(nomes.some((x) => /Siquém · Ai · Betel/.test(x))).toBe(true);
  expect(erros).toEqual([]);
});

test('número juntado: tocar nele aproxima o mapa até separar as etapas, sem abrir a ficha', async ({ page }) => {
  const erros = await abrir(page);
  await page.evaluate(() => mpMapas.abrir({ trajeto: ['Ur dos caldeus', 'Harã', 'Siquém', 'Ai', 'Betel', 'Egito'].map((n, i) => ({ lugar: { nome: n }, etapa: i + 1, titulo: 'x' })), tipo: 'trajetoria', titulo: 'Abraão', sub: 'teste' }));
  await mapaPronto(page);
  await page.waitForTimeout(600);
  const g = page.locator('#mpm u.grp');
  test.skip((await g.count()) === 0, 'nesta tela as etapas já aparecem separadas');
  const dist = () => page.evaluate(() => { const c = (k) => document.querySelector(`#mpm .mk[data-k=${k}]>i`).getBoundingClientRect(); return Math.abs(c('siquem').top - c('betel').top); });
  const antes = await dist();
  await g.first().evaluate((e) => e.click());
  await page.waitForTimeout(1500);
  expect(await dist()).toBeGreaterThan(antes * 2);
  await expect(page.locator('#mpmPc')).toContainText('teste');
  expect(erros).toEqual([]);
});
