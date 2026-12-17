import { defineConfig } from "@playwright/test";
const secret = (process.env.TEST_ADMIN_SECRET ??= crypto.randomUUID());
export default defineConfig({
  webServer: {
    command: "node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3014",
    url: "http://127.0.0.1:3014",
    env: {
      ADMIN_SECRET: secret,
      LOCAL_STORE: "1",
      PORTFOLIO_TEST: "1",
      MONGODB_URI: "",
      RESEND_API_KEY: "",
      GEMINI_API_KEY: "",
    },
  },
  testDir: "tests",
  workers: 1,
  timeout: 120000,
  use: {
    baseURL: "http://127.0.0.1:3014",
    channel: "chrome",
    colorScheme: "dark",
    viewport: { width: 1440, height: 900 },
  },
});
