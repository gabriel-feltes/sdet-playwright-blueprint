# AI-Assisted QA Engineering Strategy (2027)

AI coding assistants and testing agents are force multipliers for modern SDETs, but unchecked AI generation produces brittle locators, duplicated assertions, and false confidence. This repository follows a **Human-Architected, AI-Accelerated** workflow.

## 1. Where AI Adds High Leverage

### A. Edge-Case & Equivalence-Partition Discovery

- **Workflow:** Feed OpenAPI specs, Zod schemas (`src/schemas/booking.schema.ts`), or Jira acceptance criteria into an LLM to enumerate boundary values, malformed payloads, auth bypasses, and negative state transitions.
- **Human Gate:** An engineer filters generated scenarios against business risk and maps only high-value cases into `@smoke` or `@regression` tags to prevent suite bloat.

### B. Self-Healing Locator Analysis (Not Blind Auto-Mutation)

- **Workflow:** When a UI test fails in CI, an AI triage agent inspects the Playwright Trace, DOM snapshot, and recent frontend PR diff to classify whether the failure is a **product bug** or a **selector drift**.
- **Human Gate:** We do **not** allow runtime self-healing scripts to silently swap locators in production CI—silent healing hides real regressions (such as missing accessibility roles or broken `data-test` contracts). Instead, AI proposes a PR updating the affected Page Object (`src/pages/*`) for human review.

### C. Synthetic & Adversarial Test Data Generation

- **Workflow:** Use AI to expand domain-specific seed lists for `src/factories/` (e.g., international Unicode names, leap-year check-in/check-out windows, multi-currency edge cases) while keeping `@faker-js/faker` deterministic in runtime execution.

### D. Flake Triage & Root-Cause Summarization

- **Workflow:** Summarize recurring failure clusters across JUnit XML (`test-results/junit-results.xml`) and Allure history to distinguish genuine regressions from transient upstream latency.

## 2. Explicit Guardrails (What AI Is Never Permitted to Do)

1. **No Autonomous Architecture Changes:** AI does not invent new base classes, bypass `src/fixtures/test.fixture.ts`, or hardcode `process.env` reads outside `src/config/env.ts`.
2. **No Flaky Escape Hatches:** Any AI-suggested `page.waitForTimeout()`, `{ force: true }`, or brittle XPath is automatically blocked by `eslint-plugin-playwright` in the `quality-gate` CI job.
3. **No Secret or PII Leakage:** Real staging/production credentials, customer PII, or internal tokens are never pasted into external LLM prompts; only `.env.example` and synthetic factory schemas are shared.
4. **No Unverified Green Tests:** Every AI-drafted test must be intentionally broken at least once (mutation check) to prove the assertion actually fails when the system under test regresses.

## 3. AI-Assisted PR Review Checklist

Before merging any test code drafted with AI assistance, the author verifies:

- [ ] Locators use `getByTestId`, `getByRole`, or `getByLabel` (zero brittle CSS chains or XPath).
- [ ] Assertions are web-first (`await expect(locator).toBeVisible()`) with zero hard sleeps.
- [ ] API responses are validated through Zod schemas rather than loose `expect(body).toBeTruthy()`.
- [ ] Test creates and cleans up its own state (`finally` block) and passes under `--repeat-each=3` in parallel.
- [ ] `npm run ci:verify` passes with zero warnings.
