import { defineConfig } from "@playwright/test";
export default defineConfig({
  timeout: 60000,
  use: {
    baseURL: "http://localhost:3000",
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: true,
  },
  testMatch: "**/*.spec.ts",
});
