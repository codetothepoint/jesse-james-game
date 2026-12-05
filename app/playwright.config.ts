import { defineConfig, devices } from '@playwright/test'
import { APP } from './src/app.ts'

// The e2e tests run against the production build (npm run build first), served by vite preview
// under the real base path, on one Android-sized and one iPhone-sized browser.
const port = 4173

export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 1 : 0,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${String(port)}${APP.basePath}`,
    trace: 'off',
  },
  projects: [
    { name: 'chromium-phone', use: { ...devices['Pixel 7'] } },
    { name: 'webkit-phone', use: { ...devices['iPhone 14'] } },
  ],
  webServer: {
    command: 'npm run preview',
    url: `http://localhost:${String(port)}${APP.basePath}`,
    reuseExistingServer: !process.env['CI'],
  },
})
