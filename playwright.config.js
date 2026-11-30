const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
  testDir: './tests/e2e',
  use: { baseURL: 'http://127.0.0.1:3000' },
  webServer: { command: 'node src/server.js', url: 'http://127.0.0.1:3000/login.html', reuseExistingServer: !process.env.CI },
});
