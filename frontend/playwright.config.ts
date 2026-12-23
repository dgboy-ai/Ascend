import { defineConfig } from "@playwright/test";

/* Thin smoke harness: run against an already-running Ascend stack
 * (backend on :8000 + production frontend on :3002, or point
 * E2E_BASE_URL at any deployed instance). These tests cover the error-UI
 * surface — login rendering, branded 404, and unauthenticated redirects —
 * without needing seeded accounts. */
export default defineConfig({
  testDir: "./tests",
  timeout: 30_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  reporter: "line",
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://127.0.0.1:3002",
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium" }],
});
