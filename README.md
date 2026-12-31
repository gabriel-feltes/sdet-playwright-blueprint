# SDET Playwright Blueprint (2027)

<p>
  <a href="https://github.com/gabriel-feltes/sdet-playwright-blueprint/actions/workflows/ci.yml"><img src="https://github.com/gabriel-feltes/sdet-playwright-blueprint/actions/workflows/ci.yml/badge.svg" alt="QA Automation Pipeline" /></a>
  <a href="https://gabriel-feltes.github.io/sdet-playwright-blueprint/"><img src="https://img.shields.io/badge/Live%20Report-Playwright%20HTML-2EAD33?logo=playwright&logoColor=white" alt="Live Playwright Report" /></a>
</p>

A production-grade QA Automation & SDET framework built in strict **TypeScript**, demonstrating modern quality engineering across **UI E2E**, **API Contract Validation**, **Performance SLOs**, **Containerization**, and **Sharded CI/CD**.

## Architecture Overview

```mermaid
flowchart TB
    subgraph Config["Configuration & Quality Guardrails"]
        ENV["src/config/env.ts (Zod Fail-Fast)"]
        LINT["ESLint v9 + eslint-plugin-playwright + Prettier"]
    end

    subgraph DI["Playwright Custom Fixtures (Dependency Injection)"]
        FIX["src/fixtures/test.fixture.ts"]
    end

    subgraph Core["Framework Layers"]
        POM["Page Objects (LoginPage, InventoryPage)"]
        API["BookingClient (APIRequestContext)"]
        ZOD["Zod Runtime Schemas (booking.schema.ts)"]
        FAC["Faker Data Factory (booking.factory.ts)"]
    end

    subgraph Execution["Test & Performance Suites"]
        UI["tests/ui/*.spec.ts (@ui, @smoke, @regression)"]
        APIT["tests/api/*.spec.ts (@api, @smoke, @regression)"]
        K6["performance/booking-load.k6.js (k6 SLOs)"]
    end

    subgraph Delivery["Containerization & Sharded CI/CD"]
        DOC["Dockerfile + docker-compose.yml"]
        GHA["GitHub Actions (Quality Gate -> API + Sharded UI -> Merge Reports -> k6)"]
        REP["Merged Playwright HTML + Allure Reports"]
    end

    ENV --> FIX
    FIX --> POM
    FIX --> API
    API --> ZOD
    FAC --> APIT
    POM --> UI
    API --> APIT
    UI --> GHA
    APIT --> GHA
    K6 --> GHA
    DOC --> GHA
    GHA --> REP
```

## Tech Stack & Target Systems

| Layer               | Technology                                           | Target / Role                                                    |
| :------------------ | :--------------------------------------------------- | :--------------------------------------------------------------- |
| Language            | TypeScript 5.8 (Strict + `noUncheckedIndexedAccess`) | Compile-time safety across all framework layers                  |
| UI & API Automation | Playwright (`@playwright/test`)                      | **SauceDemo** (Web UI) & **Restful-Booker** (REST API)           |
| Contract Validation | Zod                                                  | Runtime response schema validation + static type inference       |
| Test Data           | `@faker-js/faker`                                    | Isolated, parallel-safe data generation with overrides           |
| Performance         | Grafana k6                                           | Smoke & load profiles with automated p95/error-rate SLOs         |
| Containers          | Docker & Docker Compose                              | Pinned Playwright image with `ipc: host` and `1GB` shared memory |
| CI/CD & Reporting   | GitHub Actions, Blob Merge, Allure                   | Sharded execution, unified HTML/Allure artifacts, GitHub Pages   |
| Static Analysis     | ESLint v9 Flat Config + Prettier                     | Blocks flaky anti-patterns (`waitForTimeout`, floating promises) |

## Quick Start (Local)

### Prerequisites

- Node.js `>= 22`
- Docker & Docker Compose (optional, for containerized execution)
- Grafana k6 (optional, for local performance runs)

### Installation

```bash
git clone https://github.com/gabriel-feltes/sdet-playwright-blueprint.git
cd sdet-playwright-blueprint
cp .env.example .env
npm ci
npx playwright install --with-deps chromium
```

### Running Tests

```bash
# Static analysis gate (TypeScript + ESLint + Prettier)
npm run ci:verify

# Fast PR feedback loop (@smoke across UI and API)
npm run test:smoke

# Layer-specific runs
npm run test:api
npm run test:ui
npm run test:ui:debug

# Full regression suite against staging
npm run test:staging

# Performance testing (smoke or load profile)
TEST_PROFILE=smoke npm run test:perf
TEST_PROFILE=load npm run test:perf

# Open reports
npm run report:html
npm run report:allure:generate && npm run report:allure:open
```

### Running in Docker

```bash
# Run API + Chromium UI suite inside a pinned Playwright container
docker compose run --rm playwright-tests

# Run @smoke suite only
docker compose run --rm playwright-smoke

# Run k6 performance smoke test without installing k6 locally
docker compose run --rm k6-perf
```

## Key Architectural Decisions

1. **Custom Fixtures over `beforeEach` & BasePage Inheritance:** Dependencies (`loginPage`, `authenticatedInventoryPage`, `bookingClient`, `authToken`) are lazily injected per test via `base.extend`. API tests never instantiate browser Page Objects, and authenticated UI tests stay free of login boilerplate.
2. **Runtime Contract Testing with Zod:** TypeScript types disappear after transpilation. Parsing every API client response through Zod guarantees that unexpected backend schema changes fail immediately with field-level diagnostics.
3. **Self-Cleaning Stateful Tests:** Every CRUD test generates isolated records via `buildBookingPayload()` and deletes them in a `finally` block so parallel workers never collide.
4. **Sharding with Blob Report Merging:** CI splits UI tests across parallel shards using `--reporter=blob`, then merges all blobs into a single Playwright HTML report and unified Allure report.
5. **Responsible AI Workflow:** See [`docs/AI_TESTING_STRATEGY.md`](docs/AI_TESTING_STRATEGY.md) for how AI agents accelerate test design and triage while humans retain architectural ownership.
6. **LLM Evals, RAG & Agent Harness:** `src/evals/` and `tests/evals/` validate retrieval recall, groundedness, abstention, tool-call schemas, and prompt-injection refusals in a dedicated zero-browser `evals` Playwright project (`npm run test:evals`) gated in GitHub Actions.
