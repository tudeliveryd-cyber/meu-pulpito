// Testes automáticos de app/licenca.js (C5). Nenhuma chamada real à Araújo Tech:
// todas as respostas da licença são simuladas. Ver tests/licenca/LEIA-ME.md.
const { test, expect } = require('@playwright/test');

const API = 'https://firestore.googleapis.com/v1/projects/araujotech-catalogos/databases/(default)/documents/licencias/';
const EMAIL = 'pastor.teste@exemplo.com';
const doc = (status, name = 'Igreja Teste', sys = 'pulpito') => ({
  name: 'projects/araujotech-catalogos/databases/(default)/documents/licencias/mp-x',
  fields: { status: { stringValue: status }, name: { stringValue: name }, sys: { stringValue: sys } }
});

// Responde a licença conforme `state.mode`; registra todas as requisições externas.
async function setup(page, { lang = 'pt-BR', storage = {} } = {}) {
  const state = { mode: '404', calls: [], external: [] };
  await page.route('**/*', async (route) => {
    const url = route.request().url();
    if (url.startsWith('http://127.0.0.1')) return route.continue();
    state.external.push(url);
    if (!url.startsWith(API)) return route.abort();
    state.calls.push(url);
    const m = state.mode;
    if (m === 'offline') return route.abort('internetdisconnected');
    if (m === '404') return route.fulfill({ status: 404, contentType: 'application/json', body: '{"error":{"code":404}}' });
    if (m === '500') return route.fulfill({ status: 500, body: 'erro' });
    if (m === 'lixo') return route.fulfill({ status: 200, contentType: 'application/json', body: '<<não é json>>' });
    if (m === 'semnome') return route.fulfill({ status: 200, contentType: 'application/json', body: '{"fields":{"status":{"stringValue":"suspenso"}}}' });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(doc(m)) });
  });
  await page.addInitScript(([lang, storage]) => {
    document.documentElement.lang = lang;
    for (const k in storage) localStorage.setItem(k, storage[k]);
  }, [lang, storage]);
  await page.goto('/tests/licenca/harness.html');
  await page.evaluate((l) => { document.documentElement.lang = l; }, lang);
  return state;
}
const start = (page) => page.evaluate((e) => window.mpLicStart({ email: e }), EMAIL);
const check = (page) => page.evaluate(() => window.mpLicCheck());
const overlay = (page) => page.locator('#mplic');

test('conta sem licença (404) = ativa, sem tela de bloqueio', async ({ page }) => {
  const s = await setup(page);
  const key = await start(page);
  await expect.poll(() => s.calls.length).toBeGreaterThan(0);
  await check(page);
  await expect(overlay(page)).toHaveCount(0);
  expect(key).toMatch(/^mp-[0-9a-f]{24}$/);
  const saved = await page.evaluate((k) => JSON.parse(localStorage.getItem('mp.lic.' + k)), key);
  expect(saved.s).toBe('activo');
});

test('ativação: status "activo" não bloqueia', async ({ page }) => {
  const s = await setup(page); s.mode = 'activo';
  await start(page); await check(page);
  await expect(overlay(page)).toHaveCount(0);
});

test('suspensão mostra a tela em português e liberação tira a tela', async ({ page }) => {
  const s = await setup(page); s.mode = 'suspenso';
  await start(page); await check(page);
  await expect(overlay(page)).toBeVisible();
  await expect(overlay(page)).toContainText('Sistema suspenso');
  await expect(overlay(page)).toContainText('Seus dados estão guardados');
  const href = await overlay(page).locator('a').getAttribute('href');
  expect(href).toContain('https://wa.me/595982086171');
  s.mode = 'activo'; await check(page);
  await expect(overlay(page)).toHaveCount(0);
});

test('suspensão em espanhol usa "usted"', async ({ page }) => {
  const s = await setup(page, { lang: 'es' }); s.mode = 'suspenso';
  await start(page); await check(page);
  await expect(overlay(page)).toContainText('Sistema suspendido');
  await expect(overlay(page)).toContainText('comuníquese con Araújo Tech');
  await expect(overlay(page)).toContainText('Sus datos están guardados');
  await expect(overlay(page)).not.toContainText('comunicate');
  await expect(overlay(page)).not.toContainText('Volvé');
});

test('plano Igrejas mostra "Meu Púlpito Igrejas"', async ({ page }) => {
  const s = await setup(page); s.mode = 'suspenso';
  await page.route(API + '**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(doc('suspenso', 'Igreja X', 'iglesia')) }));
  await start(page); await check(page);
  await expect(overlay(page)).toContainText('Meu Púlpito Igrejas');
});

for (const mode of ['offline', '500', 'lixo', 'semnome']) {
  test(`erro (${mode}) não bloqueia conta ativa`, async ({ page }) => {
    const s = await setup(page); s.mode = 'activo';
    await start(page); await check(page);
    s.mode = mode; await check(page);
    await expect(overlay(page)).toHaveCount(0);
  });
  test(`erro (${mode}) não libera conta suspensa (mantém o último estado)`, async ({ page }) => {
    const s = await setup(page); s.mode = 'suspenso';
    await start(page); await check(page);
    s.mode = mode; await check(page);
    await expect(overlay(page)).toBeVisible();
  });
}

test('sem internet: último estado "suspenso" vale ao abrir', async ({ page, context }) => {
  const s = await setup(page); s.mode = 'suspenso';
  const key = await start(page); await check(page);
  s.mode = 'offline';
  await page.reload();
  await start(page);
  await expect(overlay(page)).toBeVisible();
  expect(key).toBeTruthy();
});

test('sem internet: último estado "activo" não bloqueia', async ({ page }) => {
  const s = await setup(page); s.mode = 'activo';
  await start(page); await check(page);
  s.mode = 'offline';
  await page.reload(); await start(page); await check(page);
  await expect(overlay(page)).toHaveCount(0);
});

test('estado guardado pelo script antigo (atlic_) continua valendo', async ({ page }) => {
  const key = await (async () => { const s = await setup(page); s.mode = 'offline'; return page.evaluate((e) => window.mpLicKey(e), EMAIL); })();
  await page.evaluate((k) => localStorage.setItem('atlic_' + k, JSON.stringify({ s: 'suspenso', n: 'X', y: 'pulpito' })), key);
  await page.reload();
  await start(page);
  await expect(overlay(page)).toBeVisible();
});

test('só consulta um documento pelo id, com os 3 campos; nunca lista nem baixa script', async ({ page }) => {
  const s = await setup(page); s.mode = 'activo';
  await start(page); await check(page);
  expect(s.calls.length).toBeGreaterThan(0);
  for (const u of s.calls) {
    const url = new URL(u);
    expect(url.pathname).toMatch(/\/documents\/licencias\/mp-[0-9a-f]{24}$/);
    expect(url.pathname).not.toContain(':runQuery');
    expect(url.searchParams.getAll('mask.fieldPaths').sort()).toEqual(['name', 'status', 'sys']);
  }
  expect(s.external.every((u) => u.startsWith(API))).toBe(true);
  expect(s.external.some((u) => u.includes('araujotechsistemas.com'))).toBe(false);
  const ext = await page.evaluate(() => [...document.scripts].map((x) => x.src).filter((x) => x && !x.startsWith(location.origin)));
  expect(ext).toEqual([]);
});

test('sair da conta tira a tela e para a consulta', async ({ page }) => {
  const s = await setup(page); s.mode = 'suspenso';
  await start(page); await check(page);
  await expect(overlay(page)).toBeVisible();
  await page.evaluate(() => window.mpLicStop());
  await expect(overlay(page)).toHaveCount(0);
  const n = s.calls.length; await check(page);
  expect(s.calls.length).toBe(n);
});

test('trocar de conta não herda o bloqueio da anterior', async ({ page }) => {
  const s = await setup(page); s.mode = 'suspenso';
  await start(page); await check(page);
  await expect(overlay(page)).toBeVisible();
  await page.evaluate(() => window.mpLicStop());
  s.mode = '404';
  await page.evaluate(() => window.mpLicStart({ email: 'outro.pastor@exemplo.com' }));
  await page.evaluate(() => window.mpLicCheck());
  await expect(overlay(page)).toHaveCount(0);
});

test('nome vindo da licença é escapado (sem HTML injetado)', async ({ page }) => {
  await setup(page);
  await page.route(API + '**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(doc('suspenso', '<img src=x onerror=alert(1)>')) }));
  await start(page); await check(page);
  await expect(overlay(page)).toBeVisible();
  expect(await overlay(page).locator('img[src="x"]').count()).toBe(0);
});
