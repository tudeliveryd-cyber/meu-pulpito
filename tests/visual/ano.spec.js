// B4: visão «Ano» na Agenda. Planejar um domingo cria o evento na Agenda que já existe; séries aparecem
// no ano; «O que já preguei» bate com a contagem manual. Modo local, dados de teste.
const { test, expect } = require('@playwright/test');

// 20 sermões de teste: livros e lugares conhecidos para conferir a contagem à mão
const BOOKS = ['João 3:16', 'João 1:1', 'Romanos 8:28', 'Salmos 23:1', 'João 15:5', 'Romanos 12:1', 'Gênesis 1:1', 'Mateus 5:3', 'Salmos 1:1', 'João 10:11',
  'Efésios 2:8', 'Atos 2:38', 'Romanos 5:8', 'Salmos 91:1', 'Lucas 15:11', 'João 14:6', 'Isaías 53:5', 'Mateus 28:19', 'Hebreus 11:1', 'Filipenses 4:13'];
const SERM = BOOKS.map((r, i) => ({ id: 's' + i, lang: 'pt', category: '', fav: false, created: i + 1, updated: i + 1, v: 2,
  html: `<h1>Sermão ${i}</h1><blockquote data-ref="${r}"></blockquote><p>Veja também Atos 1:8.</p>`,
  log: i < 16 ? [{ date: '2026-0' + (1 + (i % 9)) + '-0' + (1 + (i % 7)), place: i % 4 === 0 ? 'anexo' : 'sede' }] : [] }));
// esperado (só os 16 pregados, pelo Texto base): João 4 (0,1,4,9), Romanos 3 (2,5,12), Salmos 3 (3,8,13), Gênesis 1, Mateus 1 (7), Efésios 1, Atos 1, Lucas 1 (14), João 14:6 é o 15 → João 5
const SERIE = { id: 'sr', lang: 'pt', category: '', fav: false, created: 99, updated: 99, v: 2, log: [], html: '<h1>Parte 1 da série</h1>', serie: { n: 'Romanos', p: 1 } };

async function abrir(page, { agenda = [], meta = {}, lang = 'pt' } = {}) {
  await page.route('**/*', (r) => (r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort()));
  await page.addInitScript(({ S, agenda, meta, lang }) => {
    if (sessionStorage.getItem('mp.t.seed')) return; sessionStorage.setItem('mp.t.seed', '1');
    localStorage.setItem('pulpito.local', 'true');
    localStorage.setItem('pulpito.v1', JSON.stringify(S));
    localStorage.setItem('pulpito.agenda', JSON.stringify(agenda));
    localStorage.setItem('pulpito.meta', JSON.stringify(Object.assign({ name: 'Pr. Teste', welcomed: 1, onb: 1 }, meta)));
    localStorage.setItem('mp.prefs', JSON.stringify({ ui: lang, theme: 'auto' }));
    localStorage.setItem('mp.tip', 'true'); localStorage.setItem('mp.tipc2', '9'); localStorage.setItem('mp.instx', '1');
  }, { S: [...SERM, SERIE], agenda, meta, lang });
  await page.goto('/app/index.html');
  await page.waitForFunction(() => !!window.mpDS);
  await page.evaluate(() => mpDS.local());
  await page.waitForTimeout(300);
  await page.evaluate(() => mpDS.go('agenda'));
  await page.locator('[data-act=agMode][data-m=year]').click();
}
const proxDomingo = () => { const d = new Date(); d.setDate(d.getDate() + ((7 - d.getDay()) % 7 || 7)); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };

test('Ano: «O que já preguei» confere com a contagem manual dos 20 sermões', async ({ page }) => {
  const erros = []; page.on('pageerror', (e) => erros.push(e.message));
  await abrir(page);
  const st = page.locator('.yr-stats');
  await expect(st).toContainText('16 sermões pregados');
  const mais = await st.locator('.yr-sc').first().locator('.tag').allTextContents();
  // empate desfeito pela ordem canônica
  expect(mais.slice(0, 3)).toEqual(['João · 5', 'Salmos · 3', 'Romanos · 3']);
  // 66 livros menos os 8 pregados (João, Romanos, Salmos, Gênesis, Mateus, Efésios, Atos, Lucas)
  await expect(st).toContainText('Livros ainda não pregados (58)');
  // por igreja: i % 4 === 0 em 0..15 → 4 no anexo, 12 na sede
  const ig = await st.locator('.yr-sc').last().locator('.tag').allTextContents();
  expect(ig).toEqual(['Sede · 12', 'Anexo · 4']);
  expect(erros).toEqual([]);
});

test('Ano: planejar um domingo cria o evento na Agenda que já existe', async ({ page }) => {
  await abrir(page);
  const d = proxDomingo();
  await page.locator(`[data-act=evNewDay][data-d="${d}"]`).click();
  await expect(page.locator('#evD')).toHaveValue(d);
  await page.locator('#evTh').fill('João 3 — Nascer de novo');
  await page.locator('.sheet .btn.gold').last().click();
  const ag = await page.evaluate(() => JSON.parse(localStorage.getItem('pulpito.agenda')));
  expect(ag.length).toBe(1);
  expect(ag[0]).toMatchObject({ date: d, theme: 'João 3 — Nascer de novo' });
  await expect(page.locator(`#yr-${d.slice(0, 7)} .yr-row[data-act=evEdit]`)).toContainText('João 3 — Nascer de novo');
  // o fluxo atual da Agenda oferece o calendário do celular depois de salvar
  await page.getByRole('button', { name: 'Agora não' }).click();
  // o mesmo evento aparece em «Próximos» (não é uma segunda agenda)
  await page.locator('[data-act=agMode][data-m=up]').click();
  await expect(page.locator('.ag-focus')).toContainText('João 3 — Nascer de novo');
});

test('Ano: séries no calendário, tema do mês, datas especiais e troca de ano', async ({ page }) => {
  const d = proxDomingo();
  await abrir(page, { agenda: [{ id: 'e1', date: d, time: '19:00', place: 'sede', type: 'Culto', sermonId: 'sr', theme: '' }] });
  await expect(page.locator(`#yr-${d.slice(0, 7)} .yr-ser`)).toContainText('Romanos');
  const key = d.slice(0, 7);
  await page.locator(`[data-act=ypTheme][data-m="${key}"]`).click();
  await page.locator('#ypIn').fill('Família');
  await page.locator('#ypOk').click();
  await expect(page.locator(`[data-act=ypTheme][data-m="${key}"]`)).toHaveText('Família');
  const meta = await page.evaluate(() => JSON.parse(localStorage.getItem('pulpito.meta')));
  expect(meta.yp[key]).toBe('Família');
  // Páscoa calculada para o ano seguinte aparece
  const Y = +new Date().getFullYear() + 1;
  await page.locator('[data-act=agYr][data-n="1"]').click();
  await expect(page.locator('.yr-y')).toHaveText(String(Y));
  await expect(page.locator('.yr-ms')).toContainText('Páscoa');
  await expect(page.locator('.yr-ms')).toContainText('Natal');
});

test('Ano em espanhol', async ({ page }) => {
  await abrir(page, { lang: 'es' });
  await expect(page.locator('[data-act=agMode][data-m=year]')).toHaveText('Año');
  await expect(page.locator('.yr-stats')).toContainText('Lo que ya prediqué');
  await expect(page.locator('.yr-row.empty').filter({ hasText: 'Planificar este domingo' }).first()).toBeVisible();
});

const fs = require('fs');
let AXE = null;
try { AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'); } catch (e) { /* axe-core ausente: o teste de contraste é pulado */ }
for (const theme of ['light', 'dark']) {
  test(`Contraste e alvos de toque da visão Ano (${theme})`, async ({ page }) => {
    test.skip(!AXE, 'axe-core não instalado');
    await abrir(page, { agenda: [{ id: 'e1', date: proxDomingo(), time: '19:00', place: 'sede', type: 'Culto', sermonId: 'sr', theme: '' }] });
    await page.evaluate((m) => mpDS.theme(m), theme);
    await page.waitForTimeout(800);
    await page.addScriptTag({ content: AXE });
    const v = await page.evaluate(async () => { const x = await axe.run({ include: [['.yr-bar'], ['.yr-ms'], ['.yr-stats']] }, { runOnly: ['color-contrast'] }); return x.violations.flatMap((v) => v.nodes.map((n) => n.target.join(' '))); });
    expect(v).toEqual([]);
    const small = await page.evaluate(() => [...document.querySelectorAll('.yr-bar button, .yr-ms button, .yr-stats button')].filter((b) => b.offsetParent && b.getBoundingClientRect().height < 44 && !b.closest('.yr-chips') && !(b.classList.contains('lnk') && getComputedStyle(b, '::after').height === '44px')).map((b) => b.className + ':' + b.textContent.trim().slice(0, 20)));
    expect(small).toEqual([]);
  });
}
