import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 45_000,
  expect: { timeout: 15_000 },
  retries: 0,
  reporter: "list",
  outputDir: "test-results",
  use: {
    baseURL: "http://localhost:3000",
    browserName: "chromium",
    channel: process.env.ECO_E2E_BROWSER_CHANNEL,
    headless: true,
    reducedMotion: "reduce",
    trace: "off",
    screenshot: "off",
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 960 } } },
    { name: "mobile", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
});
