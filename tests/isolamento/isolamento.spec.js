// Prova que a PRÉVIA não consegue ler nem alterar dados reais:
// tudo o que ela serve e todo pedido de rede apontam só para meu-pulpito-dev.
const { test, expect } = require('@playwright/test');

const DEV = 'meu-pulpito-dev';
const DEV_KEY = 'AIzaSyAhCtbwuDaw_JJP8GIJhLIYczG5oe8N-k8';
const PROIBIDO = ['meu-pulpito-app', '470479497085', 'AIzaSyAuOBVdU5-bcFuaVEsGv4iK8H2krFU9Un8'];
const temProibido = (s) => PROIBIDO.filter((p) => String(s).includes(p));
const PAGINAS = ['/', '/app/', '/escritorio/', '/reuniao/', '/projetar/', '/p/', '/planos/', '/legal.html'];
const ARQUIVOS = ['/app/firebase-config.js', '/app/app.js', '/app/sw.js', '/sw.js', '/ambiente.js'];

test.beforeAll(() => {
  if (!process.env.PREVIA_URL) throw new Error('Defina PREVIA_URL com o endereço da prévia');
  if (/meupulpito\.com/i.test(process.env.PREVIA_URL)) throw new Error('PREVIA_URL aponta para PRODUÇÃO. Abortado.');
});

test('nenhum arquivo servido pela prévia contém dados de produção', async ({ request }) => {
  for (const p of [...PAGINAS, ...ARQUIVOS]) {
    const r = await request.get(p);
    expect(r.status(), p).toBeLessThan(400);
    const body = await r.text();
    const achou = p === '/ambiente.js' ? [] : temProibido(body);
    expect(achou, `produção encontrada em ${p}`).toEqual([]);
    if (p.endsWith('/') || p.endsWith('.html')) expect(body, `${p} sem a guarda`).toContain('src="/ambiente.js"');
  }
  const cfg = await (await request.get('/app/firebase-config.js')).text();
  expect(cfg).toContain(`projectId: "${DEV}"`);
});

test('as páginas só conversam com o projeto de testes e mostram a faixa', async ({ page }) => {
  const pedidos = [];
  page.on('request', (r) => pedidos.push(r.url()));
  for (const p of PAGINAS) {
    await page.goto(p, { waitUntil: 'load' });
    await page.waitForTimeout(2500);
    await expect(page.locator('#mp-ambiente'), `faixa em ${p}`).toBeVisible();
    const proj = await page.evaluate(() => (window.FIREBASE_CONFIG || window.FBC || {}).projectId || null);
    if (proj) expect(proj, p).toBe(DEV);
  }
  const ruins = pedidos.filter((u) => temProibido(u).length);
  expect(ruins, 'pedidos para produção').toEqual([]);
});

test('a guarda bloqueia qualquer pedido para produção antes de sair do aparelho', async ({ page }) => {
  const saiu = [];
  page.on('request', (r) => { if (temProibido(r.url()).length) saiu.push(r.url()); });
  await page.goto('/app/');
  const res = await page.evaluate(async () => {
    const out = {};
    try { await fetch('https://firestore.googleapis.com/v1/projects/meu-pulpito-app/databases/(default)/documents/x/y'); out.fetch = 'passou'; }
    catch (e) { out.fetch = 'bloqueado'; }
    try { const x = new XMLHttpRequest(); x.open('GET', 'https://meu-pulpito-app.firebaseapp.com/'); x.send(); out.xhr = 'passou'; }
    catch (e) { out.xhr = 'bloqueado'; }
    out.contador = window.__mpBloqueios || 0;
    // pedido para o projeto de TESTES não pode ser bloqueado pela guarda
    try { await fetch('https://meu-pulpito-dev.web.app/robots.txt', { mode: 'no-cors' }); } catch (e) {}
    out.depoisDoDev = window.__mpBloqueios || 0;
    return out;
  });
  expect(res).toEqual({ fetch: 'bloqueado', xhr: 'bloqueado', contador: 2, depoisDoDev: 2 });
  expect(saiu).toEqual([]);
});

test('login de teste entra no projeto de testes e o Firestore usado é o de testes', async ({ page }) => {
  const senha = process.env.MP_DEV_SENHA_TESTE;
  test.skip(!senha, 'MP_DEV_SENHA_TESTE não definido');
  const pedidos = [];
  page.on('request', (r) => pedidos.push(r.url()));
  await page.goto('/app/');
  await page.waitForFunction(() => window.firebase && firebase.auth, null, { timeout: 30000 });
  const r = await page.evaluate(async ({ senha }) => {
    if (!firebase.apps.length) firebase.initializeApp(window.FIREBASE_CONFIG);
    const cred = await firebase.auth().signInWithEmailAndPassword('pastor.gratis@teste.meupulpito.com', senha);
    const tok = await cred.user.getIdTokenResult();
    let leitura = 'ok';
    try { await firebase.firestore().collection('usuarios').doc(cred.user.uid).get(); } catch (e) { leitura = e.code || 'erro'; }
    await firebase.auth().signOut();
    return { aud: tok.claims.aud, iss: tok.claims.iss, leitura };
  }, { senha });
  expect(r.aud).toBe(DEV);
  expect(r.iss).toContain(DEV);
  const auth = pedidos.filter((u) => /identitytoolkit|securetoken/.test(u));
  expect(auth.length).toBeGreaterThan(0);
  for (const u of auth) expect(u).toContain(DEV_KEY);
  const fs = pedidos.filter((u) => u.includes('firestore.googleapis.com'));
  for (const u of fs) expect(decodeURIComponent(u)).not.toMatch(/projects\/meu-pulpito-app/);
  expect(pedidos.filter((u) => temProibido(u).length)).toEqual([]);
});
