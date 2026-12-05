import { defineConfig, devices } from '@playwright/test'

const python = process.env.PLAYWRIGHT_PYTHON === 'py' ? 'py -3' : 'python3'

export default defineConfig({
  testDir: './tests',
  testMatch: '*.spec.js',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: 'http://127.0.0.1:4173',
    launchOptions: process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
  },
  webServer: {
    command: 'npm run build && ' + python + ' -m http.server 4173 --bind 127.0.0.1 --directory dist',
    url: 'http://127.0.0.1:4173',
  },
})
