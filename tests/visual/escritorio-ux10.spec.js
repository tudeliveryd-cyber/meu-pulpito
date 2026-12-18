// UX PR 10: Escritório. Cores de estado iguais às do app e, no celular, as tabelas «Por mês» e «Preços» viram lista.
// Sem Firebase (nenhum dado real): carrega a página só para usar o CSS dela e monta as duas tabelas como o código monta.
const { test, expect } = require('@playwright/test');

async function abrir(page) {
  await page.route('**/*', (r) => (r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort()));
  page.on('pageerror', () => {});
  await page.goto('/escritorio/index.html');
  await page.evaluate(() => {
    const d = document.createElement('div'); d.id = 'tst'; d.className = 'card';
    d.innerHTML = `<table class="rt"><tr><th>Mês</th><th class="r">Pagamentos</th><th class="r">Guarani</th><th class="r">Real</th></tr>
      <tr><td>dezembro de 2026</td><td class="r" data-l="Pagamentos">3</td><td class="r" data-l="Guarani">₲ 150.000</td><td class="r" data-l="Real">R$ 90</td></tr></table>
      <table class="rt" id="pr"><tr><th>Plano</th><th>₲ Guaranis</th><th>R$ Reais</th></tr>
      <tr><td><b>Premium mensal</b></td><td data-l="₲ Guaranis"><input class="inp" value="50000"></td><td data-l="R$ Reais"><input class="inp" value="30"></td></tr></table>
      <span class="dot"></span>`;
    document.body.prepend(d);
  });
}

test('Tabelas viram lista no celular, com o nome de cada campo', async ({ page }) => {
  await abrir(page);
  const w = page.viewportSize().width;
  const row = page.locator('#tst table.rt tr').nth(1);
  const disp = await row.evaluate((r) => getComputedStyle(r).display);
  const lbl = await page.locator('#pr td[data-l]').first().evaluate((td) => getComputedStyle(td, '::before').content);
  const over = await page.locator('#tst').evaluate((el) => el.scrollWidth > el.clientWidth + 1);
  if (w <= 560) {
    expect(disp).toBe('grid');
    expect(lbl).toContain('Guaranis');
    expect(await page.locator('#tst table.rt tr').first().isVisible()).toBe(false);
  } else {
    expect(disp).toBe('table-row');
  }
  expect(over).toBe(false);
  // o campo de preço continua editável
  await page.locator('#pr input').first().fill('55000');
  await expect(page.locator('#pr input').first()).toHaveValue('55000');
});

test('Cor de «online» é o verde do app', async ({ page }) => {
  await abrir(page);
  const bg = await page.locator('#tst .dot').evaluate((d) => getComputedStyle(d).backgroundColor);
  expect(bg).toBe('rgb(29, 107, 67)'); // --ok do app (#1D6B43)
});
