import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'node:path';

/**
 * Mid/Senior Pattern (2027): Deterministic Multi-Environment Loading.
 * Resolves `.env.<TEST_ENV>` (e.g., `.env.staging`, `.env.prod`) before falling back
 * to `.env`, while allowing CI/CD injected environment variables to take highest precedence.
 */
const testEnv = process.env.TEST_ENV ?? 'staging';
dotenv.config({ path: path.resolve(process.cwd(), `.env.${testEnv}`) });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const isCI = Boolean(process.env.CI);
const uiBaseUrl = process.env.UI_BASE_URL ?? 'https://www.saucedemo.com';
const apiBaseUrl = process.env.API_BASE_URL ?? 'https://restful-booker.herokuapp.com';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,

  /**
   * Prevents accidental `.only` commits from silently skipping the rest of the suite in CI.
   */
  forbidOnly: isCI,

  /**
   * Retries absorb transient network/demo-environment hiccups in CI while keeping
   * local runs strict (0 retries) so engineers fix flakiness immediately.
   */
  retries: isCI ? 2 : 0,

  /**
   * Caps workers in containerized CI runners to avoid CPU throttling and browser OOM kills.
   */
  ...(isCI ? { workers: 2 } : {}),

  /**
   * Explicit global and assertion timeouts prevent hung pipelines and expose performance regressions.
   */
  timeout: Number(process.env.TEST_TIMEOUT_MS ?? 30_000),
  expect: {
    timeout: Number(process.env.EXPECT_TIMEOUT_MS ?? 7_000),
  },

  /**
   * Multi-channel reporting:
   * - `github` adds inline failure annotations directly on Pull Requests.
   * - `html` + `allure-playwright` provide rich visual artifacts & trend history.
   * - `junit` feeds external observability/test-management dashboards.
   */
  reporter: [
    ['list'],
    ...(isCI ? ([['github']] as const) : []),
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['junit', { outputFile: 'test-results/junit-results.xml' }],
    [
      'allure-playwright',
      {
        resultsDir: 'allure-results',
        detail: true,
        suiteTitle: true,
        environmentInfo: {
          TEST_ENV: testEnv,
          UI_BASE_URL: uiBaseUrl,
          API_BASE_URL: apiBaseUrl,
          NODE_VERSION: process.version,
        },
      },
    ],
  ],

  use: {
    /**
     * SauceDemo exposes `data-test` attributes. Configuring this globally enables
     * clean, semantic `page.getByTestId(...)` calls across all Page Objects.
     */
    testIdAttribute: 'data-test',
    actionTimeout: 10_000,
    navigationTimeout: 15_000,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  /**
   * Multi-Project Architecture:
   * Isolates fast API contract tests from browser-heavy UI suites and enables
   * targeted CI matrix execution (e.g., API + Chromium on PRs, cross-browser on nightly).
   */
  projects: [
    {
      name: 'evals',
      testDir: './tests/evals',
    },
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        baseURL: apiBaseUrl,
        extraHTTPHeaders: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
      },
    },
    {
      name: 'ui-chromium',
      testDir: './tests/ui',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: uiBaseUrl,
      },
    },
    {
      name: 'ui-firefox',
      testDir: './tests/ui',
      use: {
        ...devices['Desktop Firefox'],
        baseURL: uiBaseUrl,
      },
    },
    {
      name: 'ui-mobile-chrome',
      testDir: './tests/ui',
      use: {
        ...devices['Pixel 7'],
        baseURL: uiBaseUrl,
      },
    },
  ],
});
