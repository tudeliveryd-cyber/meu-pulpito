// Logo no tema claro: sem borda branca no contorno e sem partes translúcidas por dentro (o fundo cinza não pode aparecer através do púlpito).
const { test, expect } = require('@playwright/test');

const LIGHT = ['mark-light.png', 'logo-name-light.png', 'logo-full-light.png'];

test.describe('logo do tema claro', () => {
  test.beforeEach(({ browserName }, ti) => { test.skip(ti.project.name !== 'desktop-chromium', 'análise de pixels: basta um navegador'); });
  for (const f of LIGHT) {
    test(`${f}: contorno limpo e corpo sólido`, async ({ page }) => {
      await page.goto('/app/index.html');
      const r = await page.evaluate(async (src) => {
        const img = new Image(); img.src = '/app/' + src; await img.decode();
        const w = img.naturalWidth, h = img.naturalHeight;
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        const x = c.getContext('2d'); x.drawImage(img, 0, 0);
        const d = x.getImageData(0, 0, w, h).data;
        const A = (i, j) => (i < 0 || j < 0 || i >= w || j >= h) ? 0 : d[(j * w + i) * 4 + 3];
        let edgeWhite = 0, edge = 0, ghost = 0, body = 0;
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
          const k = (j * w + i) * 4, a = d[k + 3]; if (a < 16) continue;
          let near = false; // a 2 px do lado de fora?
          for (let dj = -2; dj <= 2 && !near; dj++) for (let di = -2; di <= 2; di++) if (A(i + di, j + dj) < 16) { near = true; break; }
          const mn = Math.min(d[k], d[k + 1], d[k + 2]), mx = Math.max(d[k], d[k + 1], d[k + 2]);
          if (near) { edge++; if (mn > 225 && mx - mn < 30 && a > 200) edgeWhite++; }
          else { body++; if (a < 200) ghost++; }
        }
        return { edgeWhite: edgeWhite / edge, ghost: ghost / body };
      }, f);
      expect(r.edgeWhite, 'pixels brancos no contorno').toBeLessThan(0.01);
      expect(r.ghost, 'partes translúcidas por dentro').toBeLessThan(0.01);
    });
  }
  test('página pública do sermão (fundo claro) usa o logo claro', async ({ request }) => {
    const html = await (await request.get('/p/index.html')).text();
    expect(html).toContain('../app/mark-light.png');
    expect(html).not.toContain('../app/mark.png');
  });
});
