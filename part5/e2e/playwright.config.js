import { fileURLToPath } from 'node:url'
import { defineConfig, devices } from '@playwright/test'

const apiPort = '3013'
const apiUrl = 'http://127.0.0.1:' + apiPort
const uiUrl = 'http://127.0.0.1:5178'

export default defineConfig({
  testDir: './tests',
  workers: 1,
  use: {
    baseURL: uiUrl,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: devices['Desktop Chrome'] }],
  webServer: [
    {
      command: 'npm run start:test',
      cwd: fileURLToPath(new URL('../../part4/', import.meta.url)),
      env: { PORT: apiPort },
      url: apiUrl + '/api/blogs',
      timeout: 180_000,
    },
    {
      command: 'npm run dev -- --host 127.0.0.1 --port 5178 --strictPort',
      cwd: fileURLToPath(new URL('../', import.meta.url)),
      env: { BLOG_API_URL: apiUrl },
      url: uiUrl,
    },
  ],
})
