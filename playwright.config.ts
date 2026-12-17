import { defineConfig } from '@playwright/test'

const local = 'http://127.0.0.1:4179'

export default defineConfig({
  testDir: './tests',
  timeout: 25_000,
  workers: 2,
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || local,
    browserName: 'chromium',
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    locale: 'pt-BR',
    trace: 'retain-on-failure',
  },
  webServer: process.env.PLAYWRIGHT_BASE_URL ? undefined : {
    command: 'node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4179 --strictPort',
    url: local,
    reuseExistingServer: false,
  },
})
