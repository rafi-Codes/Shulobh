import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  use: {
    baseURL: "http://localhost:3100",
    storageState: {
      cookies: [],
      origins: [{
        origin: "http://localhost:3100",
        localStorage: [{ name: "shulobh-cookie-consent", value: "rejected" }],
      }],
    },
    ...devices["Desktop Chrome"],
  },
  webServer: {
    command: "npm run dev -- --port 3100",
    url: "http://localhost:3100",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
