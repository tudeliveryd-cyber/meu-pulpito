// Testes do C3: presença (beat) com menos gravações e limites de tempo. Roda no app aberto, sem internet externa.
const { test, expect } = require('@playwright/test');

async function abrir(page) {
  await page.route('**/*', (r) => (r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort()));
  await page.addInitScript(() => localStorage.setItem('pulpito.local', 'true'));
  await page.goto('/app/index.html');
  await page.waitForFunction(() => !!window.mpC3);
}

test('presença: grava ao abrir, a cada 15 min, ao entrar no Editor/Pregar, e não a cada volta rápida', async ({ page }) => {
  await abrir(page);
  const r = await page.evaluate(() => {
    const { beatDue, BEAT_MAX } = mpC3; const t0 = 1e12, m = 60e3;
    return {
      primeira: beatDue(t0, 0, false, 'home', undefined),
      aos4min: beatDue(t0 + 4 * m, t0, false, 'home', 'home'),
      aos14min: beatDue(t0 + 14 * m, t0, false, 'home', 'home'),
      aos15min: beatDue(t0 + BEAT_MAX, t0, false, 'home', 'home'),
      voltaRapida: beatDue(t0 + 1 * m, t0, true, 'home', 'home'),
      voltaDepois: beatDue(t0 + 3 * m, t0, true, 'home', 'home'),
      editor: beatDue(t0 + 1 * m, t0, false, 'editor', 'home'),
      pregar: beatDue(t0 + 1 * m, t0, false, 'pregar', 'editor'),
      editorSeguido: beatDue(t0 + 10e3, t0, false, 'editor', 'home'),
      outraAba: beatDue(t0 + 1 * m, t0, false, 'bible', 'home'),
      maxMin: Math.round(BEAT_MAX / m * 10) / 10,
      admpMin: mpC3.ADMP_EVERY() / m
    };
  });
  expect(r).toEqual({ primeira: true, aos4min: false, aos14min: false, aos15min: true, voltaRapida: false, voltaDepois: true,
    editor: true, pregar: true, editorSeguido: false, outraAba: false, maxMin: 14.5, admpMin: 30 });
});

test('presença: gravações por hora com o app aberto caem de 15 para no máximo 5', async ({ page }) => {
  await abrir(page);
  const n = await page.evaluate(() => { const { beatDue } = mpC3; let last = 0, sec, c = 0; const t0 = 1e12;
    for (let s = 0; s <= 3600; s += 60) { const now = t0 + s * 1e3; if (beatDue(now, last, false, 'home', sec)) { c++; last = now; sec = 'home'; } } return c; });
  expect(n).toBeLessThanOrEqual(5);
});
