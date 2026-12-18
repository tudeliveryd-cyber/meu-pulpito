// B7: Minha Igreja — jornada do visitante, «Esta semana» e relatório do mês.
// Firebase de mentira com memória (fake-firebase-mem.js): pastor de teste com plano Igreja; nada sai do computador.
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const FAKE = fs.readFileSync(path.join(__dirname, 'fake-firebase-mem.js'), 'utf8');
// versão atual das «Novidades», para a folha não abrir por cima no meio do teste
const NEWS = (fs.readFileSync(path.join(__dirname, '../../app/app.js'), 'utf8').match(/const NEWS_VER='([^']+)'/) || [])[1];

const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const HOJE = iso(new Date());
const dias = (n) => iso(new Date(Date.now() + n * 864e5));
const YM = HOJE.slice(0, 7);

function base(extra) {
  const U = 'pulpito/u1/';
  const M = {
    'planos/u1': { plan: 'mi', updated: Date.now() - 8 * 864e5, until: Date.now() + 30 * 864e5, since: Date.now() - 864e5 },
    'pulpito/u1': { name: 'Pr. Teste', welcomed: 1, onb: 1 },
    [U + 'igreja/dados']: { n: 'Igreja Teste' },
    // visitante ANTIGO: sem os campos novos (et, px, hs)
    [U + 'visitantes/vAnt']: { n: 'Antônio Antigo', dt: dias(-40), ok: true, upd: 1 },
    [U + 'visitantes/vNovo']: { n: 'Beatriz Nova', dt: HOJE, ok: false, upd: 2 },
    [U + 'visitantes/vCel']: { n: 'Carlos Célula', dt: dias(-10), ok: true, et: 'cel', px: dias(-1), hs: [{ et: 'ct', dt: dias(-9) }, { et: 'cel', dt: HOJE }], upd: 3 },
    [U + 'membros/m1']: { n: 'Daniela Membro', sit: 'm', nasc: '1990-' + HOJE.slice(5), cad: Date.now(), bat: HOJE },
    [U + 'escalas/e1']: { dt: HOJE, f: 'Louvor', p: 'Daniela Membro' },
    [U + 'presenca/' + HOJE + '_culto']: { dt: HOJE, tipo: 'culto', p: ['m1'], v: 3 },
    [U + 'financas/f1']: { dt: HOJE, tp: 'e', cat: 'diz', v: 100 },
  };
  return Object.assign(M, extra || {});
}

async function abrir(page, { mem, lang = 'pt' } = {}) {
  await page.route('**/*', (r) => {
    const u = r.request().url();
    if (u.includes('firebase-app-compat')) return r.fulfill({ contentType: 'text/javascript', body: FAKE });
    if (u.includes('gstatic.com/firebasejs')) return r.fulfill({ contentType: 'text/javascript', body: '' });
    return u.startsWith('http://127.0.0.1') ? r.continue() : r.abort();
  });
  await page.addInitScript(({ mem, lang, news }) => {
    if (sessionStorage.getItem('mp.t.seed')) return; sessionStorage.setItem('mp.t.seed', '1');
    localStorage.removeItem('mp.fake.mem'); window.__MEM = mem;
    localStorage.setItem('pulpito.local', 'false');
    localStorage.setItem('mp.prefs', JSON.stringify({ ui: lang, theme: 'auto' }));
    localStorage.setItem('mp.tip', 'true'); localStorage.setItem('mp.tipc2', '9'); localStorage.setItem('mp.instx', '1'); localStorage.setItem('mp.onb', '1'); localStorage.setItem('mp.wa.later', '1'); localStorage.setItem('mp.news', JSON.stringify(news));
  }, { mem: mem || base(), lang, news: NEWS });
  await page.goto('/app/index.html');
  await page.waitForFunction(() => !!window.mpDS);
  await page.waitForTimeout(800);
  await page.evaluate(() => mpDS.go('igr'));
  await expect(page.locator('.ig-menu')).toBeVisible({ timeout: 15000 });
}
const mem = (page, p) => page.evaluate((p) => window.__MEM[p], p);
const sec = (page, k) => page.locator(`.ig-menu [data-ig=tab][data-k=${k}]`).click();

test('Visitante antigo abre normalmente e a jornada grava só campos novos', async ({ page }) => {
  const erros = []; page.on('pageerror', (e) => erros.push(e.message));
  await abrir(page);
  await sec(page, 'vis');
  const ant = page.locator('.ig-card', { hasText: 'Antônio Antigo' });
  await expect(ant.locator('.vj-tags')).toContainText('Contato feito'); // ok:true sem etapa = contato feito
  await expect(page.locator('.ig-card', { hasText: 'Beatriz Nova' }).locator('.vj-tags')).toContainText('1ª visita');
  await expect(page.locator('.ig-card', { hasText: 'Carlos Célula' }).locator('.vj-tags')).toContainText('Contato atrasado');
  // abre o antigo, muda para «Decisão» e marca o próximo contato
  await ant.locator('.ig-open').click();
  await expect(page.locator('#ivN')).toHaveValue('Antônio Antigo');
  await page.locator('.vj-b[data-k=dec]').click();
  await page.locator('#ivPx').fill(dias(2));
  await page.locator('#ivOk').click();
  await expect.poll(() => mem(page, 'pulpito/u1/visitantes/vAnt').then((x) => x.et)).toBe('dec');
  const v = await mem(page, 'pulpito/u1/visitantes/vAnt');
  expect(v).toMatchObject({ n: 'Antônio Antigo', ok: true, et: 'dec', px: dias(2), dt: dias(-40) });
  expect(v.hs).toEqual([{ et: 'dec', dt: HOJE }]);
  // salvar sem mudar a etapa não cria campos novos num visitante antigo
  await expect(page.locator('#ivN')).toHaveCount(0);
  await page.locator('.ig-card', { hasText: 'Beatriz Nova' }).locator('.ig-open').click();
  await expect(page.locator('#ivN')).toHaveValue('Beatriz Nova');
  await page.locator('#ivO').fill('Veio com a família');
  await page.locator('#ivOk').click();
  await expect.poll(() => mem(page, 'pulpito/u1/visitantes/vNovo').then((x) => x.obs)).toBe('Veio com a família');
  const b = await mem(page, 'pulpito/u1/visitantes/vNovo');
  expect(b.obs).toBe('Veio com a família');
  expect('et' in b || 'hs' in b || 'px' in b).toBe(false);
  // filtro por etapa
  await page.locator('[data-ig=vf][data-k=dec]').click();
  await expect(page.locator('.ig-card')).toHaveCount(1);
  expect(erros).toEqual([]);
});

test('«Marcar como contatado» avança a 1ª visita para «Contato feito»', async ({ page }) => {
  await abrir(page);
  await sec(page, 'vis');
  await page.locator('.ig-card', { hasText: 'Beatriz Nova' }).locator('[data-ig=vok]').click();
  await expect.poll(() => mem(page, 'pulpito/u1/visitantes/vNovo').then((x) => x.et)).toBe('ct');
  expect((await mem(page, 'pulpito/u1/visitantes/vNovo')).ok).toBe(true);
});

test('Esta semana junta aniversário, escala e contato atrasado', async ({ page }) => {
  await abrir(page);
  await expect(page.locator('.ig-menu [data-k=sem]')).toContainText('Esta semana');
  await sec(page, 'sem');
  const hoje = page.locator('.ig-esd.today');
  await expect(hoje).toContainText('Daniela Membro');
  await expect(hoje).toContainText('Louvor');
  await expect(page.locator('.sem-it', { hasText: 'Carlos Célula' })).toContainText('Contato atrasado');
  // tocar no visitante abre a ficha dele
  await page.locator('.sem-it', { hasText: 'Carlos Célula' }).click();
  await expect(page.locator('#ivN')).toHaveValue('Carlos Célula');
});

test('Relatório do mês: números conferem e o PDF é montado', async ({ page }) => {
  await abrir(page);
  await sec(page, 'rel');
  const r = page.locator('#igRm');
  const val = async (l) => (await r.locator('.ig-ri', { hasText: l }).first().locator('b').textContent()).trim();
  expect(await val('Visitantes no mês')).toBe(HOJE.slice(0, 7) === dias(-10).slice(0, 7) ? '2' : '1');
  expect(await val('chegaram a: Na célula')).toBe('1');
  expect(await val('Novos membros')).toBe('1');
  expect(await val('Batismos')).toBe('1');
  expect(await val('Média de presença')).toBe('4');
  await page.evaluate(() => { window.print = () => { window.__printed = document.getElementById('printArea').innerHTML; }; });
  await page.locator('[data-ig=rmpdf]').click();
  await expect.poll(() => page.evaluate(() => window.__printed || '')).toContain('Relatório de');
  const html = await page.evaluate(() => window.__printed);
  expect(html).toContain('Igreja Teste');
  expect(html).toContain('Visitantes no mês');
});

test('Sem nenhum dado novo: Minha Igreja abre igual, em espanhol', async ({ page }) => {
  const erros = []; page.on('pageerror', (e) => erros.push(e.message));
  await abrir(page, { lang: 'es', mem: { 'planos/u1': { plan: 'mi', updated: Date.now() - 8 * 864e5, until: Date.now() + 30 * 864e5 }, 'pulpito/u1': { name: 'Pr. Teste', welcomed: 1, onb: 1 } } });
  await sec(page, 'sem');
  await expect(page.locator('.empty')).toContainText('Nada programado para esta semana');
  await page.locator('[data-ig=menu]').click();
  await sec(page, 'vis');
  await expect(page.locator('.vj-f')).toHaveCount(0);
  await page.locator('[data-ig=menu]').click();
  await sec(page, 'rel');
  await expect(page.locator('#igRm')).toContainText('Visitantes en el mes');
  expect(erros).toEqual([]);
});

let AXE = null;
try { AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'); } catch (e) { /* axe-core ausente: o teste de contraste é pulado */ }
for (const theme of ['light', 'dark']) {
  test(`Contraste e alvos de toque da jornada e de «Esta semana» (${theme})`, async ({ page }) => {
    test.skip(!AXE, 'axe-core não instalado');
    await abrir(page);
    await page.evaluate((m) => mpDS.theme(m), theme);
    await page.addScriptTag({ content: AXE });
    const ax = (sel) => page.evaluate(async (sel) => { const x = await axe.run({ include: sel }, { runOnly: ['color-contrast'] }); return x.violations.flatMap((v) => v.nodes.map((n) => n.target.join(' '))); }, sel);
    await sec(page, 'vis'); await page.waitForTimeout(800);
    expect(await ax([['.vj-f'], ['.ig-list']])).toEqual([]);
    await page.locator('.ig-card', { hasText: 'Carlos Célula' }).locator('.ig-open').click();
    await page.waitForTimeout(800);
    expect(await ax([['.vj-st']])).toEqual([]);
    const small = await page.evaluate(() => [...document.querySelectorAll('.vj-b')].filter((b) => b.getBoundingClientRect().height < 44).length);
    expect(small).toBe(0);
    await page.keyboard.press('Escape');
    await page.evaluate(() => mpDS.go('igr'));
    await page.locator('[data-ig=menu]').click().catch(() => {});
    await sec(page, 'sem'); await page.waitForTimeout(800);
    expect(await ax([['.ig-esd']])).toEqual([]);
  });
}
