import {defineConfig} from '@playwright/test';

/**
 * The editor is a single module with top-level side effects, so it cannot be
 * unit-tested — which is how a toolbar button once shipped wired to an id that
 * did not exist. These run the built app in a real browser instead.
 */
/*
 * CI machines have no GPU. Chrome no longer falls back to software WebGL on
 * its own, so without these flags the 3D views come up half working (a second
 * WebGL context fails, frames stall). Turn SwiftShader on explicitly there, and
 * give software rendering more time. E2E_SOFTWARE_GL=1 reproduces CI locally.
 */
const softwareGL = !!process.env.CI || !!process.env.E2E_SOFTWARE_GL;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  ...(softwareGL ? {timeout: 60_000, expect: {timeout: 15_000}} : {}),
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'retain-on-failure',
    launchOptions: {
      ...(process.env.PLAYWRIGHT_CHROME_PATH ? {executablePath: process.env.PLAYWRIGHT_CHROME_PATH} : {}),
      ...(softwareGL ? {args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']} : {}),
    },
  },
  webServer: {
    command: 'npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173/panel/app/',
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
