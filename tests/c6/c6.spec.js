// Testes do C6: aviso de espaço cheio, aviso de gravação recusada na nuvem e número de versão único.
// Abre o app de verdade (/app/) sem internet externa: nada toca o Firebase.
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const SRC = path.resolve(__dirname, '../../app');

async function abrir(page, lang) {
  await page.route('**/*', (r) => (r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort()));
  await page.addInitScript((l) => {
    localStorage.setItem('pulpito.local', 'true');
    if (l) localStorage.setItem('pulpito.ui', JSON.stringify(l));
  }, lang);
  await page.goto('/app/index.html');
  await page.waitForFunction(() => !!window.mpC6);
}

test('versão: APP_VER do app é igual ao nome do cache do sw.js', async () => {
  const app = fs.readFileSync(path.join(SRC, 'app.js'), 'utf8');
  const sw = fs.readFileSync(path.join(SRC, 'sw.js'), 'utf8');
  const v = (app.match(/const APP_VER='(v\d+)'/) || [])[1];
  const c = (sw.match(/const CACHE="pulpito-(v\d+)"/) || [])[1];
  expect(v).toBeTruthy();
  expect(c).toBe(v);
});

test('espaço cheio: mostra aviso fixo uma vez, não apaga nada e pode fechar', async ({ page }) => {
  await abrir(page);
  await page.evaluate(() => localStorage.setItem('mp.c6.keep', '"guardado"'));
  const r = await page.evaluate(() => {
    const orig = Storage.prototype.setItem;
    Storage.prototype.setItem = function () { throw new DOMException('cheio', 'QuotaExceededError'); };
    const a = mpC6.lsSet('mp.c6.x', 1), b = mpC6.lsSet('mp.c6.y', 2);
    Storage.prototype.setItem = orig;
    return { a, b };
  });
  expect(r).toEqual({ a: false, b: false });
  await expect(page.locator('#lsFull')).toHaveCount(1);
  await expect(page.locator('#lsFull')).toContainText(/sem espaço|sin espacio/);
  expect(await page.evaluate(() => localStorage.getItem('mp.c6.keep'))).toBe('"guardado"');
  await page.locator('#lsFull button').click();
  await expect(page.locator('#lsFull')).toHaveCount(0);
  expect(await page.evaluate(() => mpC6.lsSet('mp.c6.z', 3))).toBe(true);
});

test('outro erro do aparelho (não é espaço) não mostra aviso', async ({ page }) => {
  await abrir(page);
  await page.evaluate(() => {
    const orig = Storage.prototype.setItem;
    Storage.prototype.setItem = function () { throw new Error('SecurityError'); };
    mpC6.lsSet('mp.c6.x', 1);
    Storage.prototype.setItem = orig;
  });
  await expect(page.locator('#lsFull')).toHaveCount(0);
});

test('gravação recusada pela nuvem: indicador e aviso; sem sinal continua "envia quando tiver sinal"', async ({ page }) => {
  await abrir(page);
  await page.evaluate(() => mpC6.cloudFail({ code: 'unavailable' }));
  expect(await page.evaluate(() => mpC6.syncMsg())).toBe('sync_pend');
  await page.evaluate(() => mpC6.cloudFail({ code: 'permission-denied' }));
  expect(await page.evaluate(() => mpC6.syncMsg())).toBe('sync_fail');
  await expect(page.locator('#toast')).toBeVisible();
  // um "salvo" logo em seguida (o Firestore desfaz a gravação recusada) não esconde o aviso
  await page.evaluate(() => mpC6.setSync(true, 'sync_ok'));
  expect(await page.evaluate(() => mpC6.syncMsg())).toBe('sync_fail');
  // depois de 20 s o indicador volta ao normal
  await page.evaluate(() => { mpC6.failAgo(21000); mpC6.setSync(true, 'sync_ok'); });
  expect(await page.evaluate(() => mpC6.syncMsg())).toBe('sync_ok');
});

test('textos novos existem em português e espanhol (usted)', async () => {
  const app = fs.readFileSync(path.join(SRC, 'app.js'), 'utf8');
  expect(app).toContain("sync_fail:'Não consegui salvar na sua conta. Fica salvo neste celular.'");
  expect(app).toContain("sync_fail:'No pude guardar en su cuenta. Queda guardado en este celular.'");
  expect(app).toContain("ls_full:'O celular está sem espaço para a cópia offline. Seus sermões continuam salvos na sua conta.'");
  expect(app).toContain("ls_full:'Su celular está sin espacio para la copia sin conexión. Sus sermones siguen guardados en su cuenta.'");
});
