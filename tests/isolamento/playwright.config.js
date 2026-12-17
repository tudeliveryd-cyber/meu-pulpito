// Teste de isolamento da prévia: roda contra a URL publicada (PREVIA_URL).
const { defineConfig, devices } = require('@playwright/test');
const chrome = process.env.MP_CHROME ? { launchOptions: { executablePath: process.env.MP_CHROME } } : {};
const todos = [
  { name: 'iphone-webkit', use: { ...devices['iPhone 15'] } },
  { name: 'android-chromium', use: { ...devices['Pixel 7'], ...chrome } },
];
const quais = (process.env.MP_BROWSERS || 'iphone-webkit,android-chromium').split(',');
module.exports = defineConfig({
  testDir: '.',
  timeout: 60000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: { baseURL: process.env.PREVIA_URL, trace: 'off' },
  projects: todos.filter(p => quais.includes(p.name)),
});
