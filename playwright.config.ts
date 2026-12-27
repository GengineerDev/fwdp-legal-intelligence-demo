import { defineConfig } from "@playwright/test";
export default defineConfig({
  timeout: 60000,
  use: {
    baseURL: process.env.TEST_URL || "http://localhost:3000",
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    command: "npm run dev",
    url: process.env.TEST_URL || "http://localhost:3000",
    reuseExistingServer: true,
  },
  testMatch: "**/*.spec.ts",
});
