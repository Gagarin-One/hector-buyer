import { defineConfig } from "@playwright/test";
const baseURL = process.env.TEST_URL || "http://127.0.0.1:3192";
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  timeout: 90000,
  workers: 2,
  use: { baseURL, screenshot: "only-on-failure" },
  webServer: process.env.TEST_URL
    ? undefined
    : {
        command: "npm run build && npm start -- -p 3192",
        url: baseURL,
        timeout: 120000,
      },
  projects: [
    {
      name: "webkit",
      use: {
        browserName: "webkit",
        viewport: { width: 375, height: 812 },
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: "chrome",
      use: {
        browserName: "chromium",
        channel: "chrome",
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "mobile",
      use: {
        browserName: "chromium",
        channel: "chrome",
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
});
