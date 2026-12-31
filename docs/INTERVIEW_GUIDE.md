# Technical Interview Defense Guide (15 Questions)

Use this guide to defend every architectural decision in `sdet-playwright-blueprint` during Mid-Level (Pleno) and Senior SDET interviews.

### 1. Why did you combine Page Object Model with Playwright Custom Fixtures instead of using `beforeEach` hooks?

**Defense:** `beforeEach` creates hidden coupling and forces mutable `let` variables at the top of every spec file. Playwright's `base.extend` (`src/fixtures/test.fixture.ts`) provides true dependency injection: fixtures are **lazy** (an API test never instantiates `LoginPage`), **composable** (`authenticatedInventoryPage` builds on `loginPage` and `inventoryPage`), and **automatically isolated** per test worker.

### 2. Why did you avoid a `BasePage` inheritance hierarchy?

**Defense:** Deep `BasePage` classes turn into "god objects" full of redundant wrappers around Playwright's already-ergonomic `Locator` API. Composition over inheritance keeps `LoginPage` and `InventoryPage` small, readable, and easy to refactor.

### 3. TypeScript already has interfaces—why add Zod for API testing?

**Defense:** TypeScript types are erased at compile time; they cannot protect you from a backend deployment that changes `totalprice` from `number` to `"250"`. In `src/schemas/booking.schema.ts`, Zod validates actual HTTP payloads at runtime and exports static types via `z.infer`, giving us a single source of truth for both compile-time safety and runtime contract testing.

### 4. Why did you validate environment variables with Zod in `src/config/env.ts`?

**Defense:** Failing fast. Without upfront validation, a missing CI secret or typo in `.env` causes confusing failures 10 minutes into a test run. Parsing `process.env` once at startup immediately reports exactly which variable is invalid.

### 5. Why configure `testIdAttribute: 'data-test'` in `playwright.config.ts`?

**Defense:** Playwright's `getByTestId()` defaults to `data-testid`, whereas SauceDemo exposes `data-test`. Configuring it globally avoids ugly `page.locator('[data-test="..."]')` selectors and keeps all Page Objects aligned with Playwright's built-in locator priority.

### 6. How does your framework prevent parallel test collisions?

**Defense:** Three layers of isolation: (1) `src/factories/booking.factory.ts` generates unique data per test with `@faker-js/faker`, (2) `tests/api/booking.crud.spec.ts` cleans up its created records inside a `finally` block so cleanup runs even if an assertion fails, and (3) each Playwright test gets a fresh browser context.

### 7. Why did you choose Restful-Booker instead of ReqRes for the API suite?

**Defense:** ReqRes is largely stateless (POST/DELETE don't persist real state) and added API-key gating. Restful-Booker supports real cookie-token authentication (`POST /auth`) and stateful CRUD mutations (`POST -> GET -> PUT -> PATCH -> DELETE -> 404 verification`), which lets the portfolio demonstrate real lifecycle and authorization testing (including 403 negative checks).

### 8. Why does `playwright.config.ts` set `retries: isCI ? 2 : 0` and `trace: 'on-first-retry'`?

**Defense:** Local runs stay at `0` retries so developers catch and fix flakiness immediately. In CI, `2` retries absorb transient network/demo-host blips, while `trace: 'on-first-retry'` avoids the CPU/storage penalty of recording traces for passing tests while still capturing full DOM snapshots, network logs, and console output whenever a test actually flakes or fails.

### 9. Why separate `api` and `ui-chromium` into different Playwright `projects`?

**Defense:** Speed and feedback loops. The `api` project points only to `tests/api` and runs without launching Chromium or downloading browser binaries in CI (`api-tests` job in `.github/workflows/ci.yml`), giving developers sub-minute contract feedback before UI shards finish.

### 10. Explain how your GitHub Actions sharding and report merging work.

**Defense:** The `ui-tests` job runs a matrix of 2 parallel shards (`--shard=1/2`, `--shard=2/2`), each emitting a portable Playwright blob report (`--reporter=blob`) and Allure results. Once all shards finish, the `merge-reports` job downloads every blob and runs `npx playwright merge-reports --reporter=html`, producing one unified HTML report and one unified Allure report instead of fragmented per-shard outputs.

### 11. Why do you have a `quality-gate` job before running tests in CI?

**Defense:** Static analysis (`tsc --noEmit`, ESLint, Prettier) takes ~20 seconds and requires no browsers. If a PR has a floating promise, a `waitForTimeout()`, or a broken type import, failing in `quality-gate` saves CI runner minutes and gives instant feedback.

### 12. Why did you add `ipc: host` and `shm_size: '1gb'` in `docker-compose.yml`?

**Defense:** Docker defaults `/dev/shm` to 64MB, which causes Chromium renderer processes to crash unpredictably (`Target crashed`) during parallel Playwright runs. Increasing shared memory and using `ipc: host` eliminates container-induced browser crashes.

### 13. Why pin `mcr.microsoft.com/playwright:v1.52.0-noble` and run as `pwuser` in the `Dockerfile`?

**Defense:** Pinning the exact Playwright image version matching `package.json` guarantees browser binary parity and skips downloading browsers on every build (`PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1`). Running as non-root `pwuser` follows container security best practices.

### 14. How do your k6 tests integrate into CI/CD as an automated quality gate?

**Defense:** `performance/booking-load.k6.js` defines explicit `thresholds` (e.g., `http_req_duration p(95) < 1500ms`, `business_error_rate < 5%`) and supports both `smoke` and `load` profiles. Because k6 returns a non-zero exit code when any threshold is breached, the `performance-gate` job automatically flags latency or error-rate regressions on `main`.

### 15. How do you use AI in QA without introducing flaky or low-trust tests?

**Defense:** Per `docs/AI_TESTING_STRATEGY.md`, AI accelerates edge-case brainstorming, data factory expansion, and CI failure triage, while humans own framework architecture and PR approval. We explicitly forbid silent runtime self-healing (which masks real regressions) and enforce static guardrails (`eslint-plugin-playwright`, strict TypeScript, mutation checks) so AI-assisted code meets the exact same bar as hand-written code.
