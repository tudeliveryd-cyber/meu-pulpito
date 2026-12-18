// B2: Estudo guiado da passagem em 3 etapas (Observação, Interpretação, Aplicação), anotações do estudo
// numa anotação comum e «Criar sermão com este estudo». Modo local: nada toca o Firebase nem dados reais.
const { test, expect } = require('@playwright/test');

async function abrir(page, { lang = 'pt', sermons = [] } = {}) {
  await page.route('**/*', (r) => (r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort()));
  await page.addInitScript(({ lang, sermons }) => {
    if (sessionStorage.getItem('mp.t.seed')) return; sessionStorage.setItem('mp.t.seed', '1');
    localStorage.setItem('pulpito.local', 'true');
    localStorage.setItem('pulpito.v1', JSON.stringify(sermons));
    localStorage.setItem('pulpito.agenda', '[]');
    localStorage.setItem('pulpito.meta', JSON.stringify({ name: 'Pr. Teste', welcomed: 1, onb: 1 }));
    localStorage.setItem('mp.prefs', JSON.stringify({ ui: lang, theme: 'auto' }));
    localStorage.setItem('mp.tip', 'true'); localStorage.setItem('mp.tipc2', '9'); localStorage.setItem('mp.instx', '1');
  }, { lang, sermons });
  await page.goto('/app/index.html');
  await page.waitForFunction(() => !!window.mpDS && !!window.mpEst);
  await page.evaluate(() => mpDS.local());
  await page.waitForTimeout(300);
}
const psg = async (page, b, c, v1, v2) => {
  await page.evaluate(([b, c, v1, v2]) => mpEst.openPsg(b, c, v1, v2), [b, c, v1, v2]);
  await expect(page.locator('#esPsg .es-step')).toHaveCount(3, { timeout: 15000 });
  await expect(page.locator('#esPsg [data-es="p"]').first()).toBeVisible({ timeout: 15000 });
};
const titulos = (page, sel) => page.locator(sel + ' .es-h').allTextContents();

test('3 etapas mostram todas as seções que o Estudo da Passagem já tinha', async ({ page }) => {
  const erros = []; page.on('pageerror', (e) => erros.push(e.message));
  await abrir(page);
  await psg(page, 43, 16, 14, 14); // Atos 16:14
  await expect(page.locator('.es-stp b')).toHaveText(['Observação', 'Interpretação', 'Aplicação']);
  await expect(page.locator('#esWords .es-w').first()).toBeVisible({ timeout: 15000 });
  await expect(page.locator('#esXr .es-h')).toHaveText('Textos relacionados', { timeout: 15000 });
  const s1 = await titulos(page, '#esSt1'), s2 = await titulos(page, '#esSt2'), s3 = await titulos(page, '#esSt3');
  expect(s1).toEqual(['Texto', 'Pessoas', 'Lugares e mapas', 'Acontecimentos e época', 'Palavras originais']);
  expect(s2.slice(0, 3)).toEqual(['Contexto histórico e cultural', 'Contexto anterior e posterior', 'Significado e interpretação']);
  expect(s2).toContain('Textos relacionados');
  expect(s3).toEqual(expect.arrayContaining(['Suas anotações', 'Criar sermão com este estudo']));
  // as seções de antes continuam com o mesmo conteúdo e as mesmas ações
  await expect(page.locator('#esSt1 [data-es="p"]', { hasText: 'Lídia' })).toBeVisible();
  await expect(page.locator('#esSt1 [data-es="l"]').first()).toBeVisible();
  await expect(page.locator('#esSt1 [data-es="mapr"]')).toBeVisible();
  await expect(page.locator('[data-es="serm"]').first()).toBeVisible();
  // os atalhos das etapas levam até cada uma
  await page.locator('.es-steps [data-n="3"]').click();
  await expect(page.locator('#esSt3 .es-stp')).toBeInViewport();
  expect(erros).toEqual([]);
});

test('Anotações do estudo ficam numa anotação comum e continuam depois de recarregar e sem internet', async ({ page, context }) => {
  await abrir(page);
  await psg(page, 42, 3, 16, 16);
  await page.locator('#esNt').fill('Deus amou primeiro.\nO convite é crer.');
  await expect(page.locator('#esNtSt')).toHaveText('Salvo nas suas anotações');
  const tudo = await page.evaluate(() => Object.keys(localStorage).map((k) => localStorage.getItem(k)).join('\n'));
  expect(tudo).toContain('Deus amou primeiro.');
  // recarrega (os testes bloqueiam o service worker, então a recarga é com rede) e depois segue sem internet
  await page.reload();
  await page.waitForFunction(() => !!window.mpDS && !!window.mpEst);
  await page.evaluate(() => mpDS.local());
  await page.waitForTimeout(300);
  await psg(page, 42, 3, 16, 16);
  await expect(page.locator('#esNt')).toHaveValue('Deus amou primeiro.\nO convite é crer.');
  await expect(page.locator('#esNtSt')).toHaveText('Está nas suas anotações');
  await context.setOffline(true);
  await page.locator('#esNt').fill('Deus amou primeiro.\nO convite é crer.\nSem internet também.');
  await expect(page.locator('#esNtSt')).toHaveText('Salvo nas suas anotações');
  await psg(page, 42, 3, 16, 16);
  await expect(page.locator('#esNt')).toHaveValue(/Sem internet também\./);
  // a anotação aparece na lista de anotações, tipo Estudo
  const nota = await page.evaluate(() => { const L = JSON.parse(localStorage.getItem('pulpito.notas') || '[]'); return L.find((x) => x.text && x.text.includes('Deus amou')); });
  expect(nota.type).toBe('estudio'); expect(nota.ref).toBe('João 3:16');
  // outro texto tem a própria anotação (vazia)
  await psg(page, 42, 3, 17, 17);
  await expect(page.locator('#esNt')).toHaveValue('');
});

test('«Criar sermão com este estudo» abre no Editor, no Modo Pregar e no PDF, sem mexer nos outros sermões', async ({ page }) => {
  const erros = []; page.on('pageerror', (e) => erros.push(e.message));
  const antigo = { id: 'old', lang: 'pt', category: '', fav: false, created: 1, updated: 1, log: [], v: 2, html: '<h1>Sermão antigo</h1><p>Texto.</p>' };
  await abrir(page, { sermons: [antigo] });
  await psg(page, 43, 16, 14, 14);
  await page.locator('#esNt').fill('Abrir o coração para a Palavra.');
  await page.locator('[data-es="mk"]').click();
  const ed = page.locator('#ed');
  await expect(ed).toBeVisible();
  await expect(ed.locator('blockquote[data-ref]')).toHaveAttribute('data-ref', 'Atos 16:14');
  await expect(ed.locator('h2')).toHaveText(['Introdução', '1. O que o texto diz', '2. O que o texto significa', 'Aplicação']);
  await expect(ed).toContainText('Lídia');
  await expect(ed).toContainText('Abrir o coração para a Palavra.');
  const id = await page.evaluate(() => mpDS.sermons().find((x) => x !== 'old'));
  expect(id).toBeTruthy();
  // o sermão antigo ficou igual
  const old = await page.evaluate(() => JSON.parse(localStorage.getItem('pulpito.v1')).find((s) => s.id === 'old'));
  expect(old.html).toBe(antigo.html);
  // Modo Pregar
  await page.evaluate((id) => mpDS.preach(id), id);
  await expect(page.locator('.pg')).toBeVisible();
  await expect(page.locator('.pg')).toContainText('O que o texto diz');
  await expect(page.locator('.pg')).toContainText('Aplicação');
  // PDF: a mesma impressão que o app já usa (window.print trocado por um marcador)
  await page.evaluate((id) => { window.print = () => { window.__printed = (document.getElementById('printArea') || {}).innerHTML || ''; }; mpDS.go('home'); const b = document.createElement('button'); b.dataset.act = 'share'; b.dataset.id = id; document.body.appendChild(b); b.click(); }, id);
  await page.locator('[data-pdf="print"]').click();
  await page.waitForFunction(() => !!window.__printed, null, { timeout: 15000 });
  const pdf = await page.evaluate(() => window.__printed);
  expect(pdf).toContain('O que o texto diz');
  expect(pdf).toContain('Lídia');
  expect(erros).toEqual([]);
});

test('Plano Grátis: «Criar sermão» respeita o limite de sermões', async ({ page }) => {
  const S = (i) => ({ id: 's' + i, lang: 'pt', category: '', fav: false, created: i, updated: i, log: [], v: 2, html: `<h1>S${i}</h1>` });
  await abrir(page, { sermons: Array.from({ length: 40 }, (_, i) => S(i)) });
  await psg(page, 42, 3, 16, 16);
  const antes = await page.evaluate(() => mpDS.sermons().length);
  await page.locator('[data-es="mk"]').click();
  await page.waitForTimeout(500);
  const depois = await page.evaluate(() => mpDS.sermons().length);
  const premium = await page.evaluate(() => mpApp.isPremium());
  if (!premium) { expect(depois).toBe(antes); await expect(page.locator('#ed')).toHaveCount(0); }
});

test('Estudo guiado em espanhol', async ({ page }) => {
  await abrir(page, { lang: 'es' });
  await psg(page, 43, 16, 14, 14);
  await expect(page.locator('.es-stp b')).toHaveText(['Observación', 'Interpretación', 'Aplicación']);
  await expect(page.locator('[data-es="mk"]')).toHaveText('Crear sermón con este estudio');
  await expect(page.locator('#esNt')).toHaveAttribute('placeholder', /Escriba/);
});
