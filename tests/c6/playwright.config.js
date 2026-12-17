// Configuração dos testes do C6 (avisos de falha e versão única): serve a raiz do repositório e roda em celular iPhone (WebKit) e Android (Chromium).
const { devices } = require('@playwright/test');
const path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const only = (process.env.MP_BROWSERS || 'chromium,webkit').split(',');
const all = [
  { name: 'android-chromium', use: { ...devices['Pixel 7'], launchOptions: process.env.MP_CHROME ? { executablePath: process.env.MP_CHROME } : {} }, engine: 'chromium' },
  { name: 'iphone-webkit', use: { ...devices['iPhone 15'] }, engine: 'webkit' }
];
module.exports = {
  testDir: __dirname,
  timeout: 20000,
  reporter: [['list']],
  use: { baseURL: 'http://127.0.0.1:4318', serviceWorkers: 'block' },
  webServer: { command: `python3 -m http.server 4318 --bind 127.0.0.1 --directory "${ROOT}"`, url: 'http://127.0.0.1:4318/app/index.html', reuseExistingServer: true },
  projects: all.filter((p) => only.includes(p.engine)).map(({ engine, ...p }) => p)
};
