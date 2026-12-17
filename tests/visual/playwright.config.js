// Testes das funções principais depois do novo visual (modo local, sem Firebase): iPhone (WebKit) e Android (Chromium) e computador (Chromium 1440 px).
const { devices } = require('@playwright/test');
const path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const only = (process.env.MP_BROWSERS || 'chromium,webkit').split(',');
const all = [
  { name: 'android-chromium', use: { ...devices['Pixel 7'], launchOptions: process.env.MP_CHROME ? { executablePath: process.env.MP_CHROME } : {} }, engine: 'chromium' },
  { name: 'desktop-chromium', use: { viewport: { width: 1440, height: 900 }, launchOptions: process.env.MP_CHROME ? { executablePath: process.env.MP_CHROME } : {} }, engine: 'chromium' },
  { name: 'iphone-webkit', use: { ...devices['iPhone 15'] }, engine: 'webkit' },
  // sem WebKit instalado: tela e toque do iPhone 15 no Chromium (MP_BROWSERS=iphone-chromium). Não substitui o teste no Safari.
  { name: 'tablet-chromium', use: { ...devices['iPad (gen 7)'], browserName: 'chromium', defaultBrowserType: 'chromium', launchOptions: process.env.MP_CHROME ? { executablePath: process.env.MP_CHROME } : {} }, engine: 'tablet' },
  { name: 'iphone-chromium', use: { ...devices['iPhone 15'], browserName: 'chromium', defaultBrowserType: 'chromium', launchOptions: process.env.MP_CHROME ? { executablePath: process.env.MP_CHROME } : {} }, engine: 'iphone-chromium' }
];
module.exports = {
  testDir: __dirname,
  testMatch: /.*\.spec\.js/,
  timeout: 30000,
  reporter: [['list']],
  use: { baseURL: 'http://127.0.0.1:4334', serviceWorkers: 'block' },
  webServer: { command: `python3 -m http.server 4334 --bind 127.0.0.1 --directory "${ROOT}"`, url: 'http://127.0.0.1:4334/app/index.html', reuseExistingServer: true, stdout: 'ignore', stderr: 'ignore' },
  projects: all.filter((p) => only.includes(p.engine)).map(({ engine, ...p }) => p)
};
