# Repository Instructions for AI Coding & Testing Agents

This repository (`sdet-playwright-blueprint`) is a strict TypeScript QA automation framework. Every AI-assisted change must follow the architectural rules below—never trade maintainability or determinism for speed.

## 1. Mandatory Architectural Rules

- **Dependency Injection First:** Import `test` and `expect` from `@fixtures/test.fixture`, never directly from `@playwright/test` in spec files. Reuse `loginPage`, `inventoryPage`, `authenticatedInventoryPage`, `bookingClient`, and `authToken` instead of writing `beforeEach` login hooks.
- **Composition Over Inheritance:** Keep Page Objects (`src/pages/`) flat and focused on business actions. Do not introduce a `BasePage` inheritance hierarchy.
- **Locator Priority:** Use `page.getByTestId(...)` (mapped globally to `data-test` in `playwright.config.ts`), `getByRole(...)`, `getByLabel(...)`, or `.filter({ hasText: ... })`. Never use XPath, nth-child chains, or brittle CSS class selectors.
- **Runtime Contracts:** Validate all API response bodies with Zod schemas in `src/schemas/` inside `src/api/`. Never rely on TypeScript `as` type assertions for HTTP payloads.
- **Environment Safety:** Read config exclusively through `env` from `@config/env`. Never call `process.env.X!` inside tests, pages, or API clients.
- **Parallel Isolation:** Generate unique data with `src/factories/` (`@faker-js/faker`) and clean up created API state inside a `finally` block.
- **Native Tagging:** Tag every test via Playwright's metadata object (`{ tag: ['@ui', '@smoke'] }` or `{ tag: ['@api', '@regression'] }`), never inside test title strings.

## 2. Strictly Forbidden Patterns

- No `page.waitForTimeout(...)` or arbitrary sleeps.
- No `{ force: true }` unless explicitly justified in a PR comment.
- No `.only` or skipped tests committed to `main`.
- No unawaited promises or non-web-first assertions (`expect(await locator.isVisible()).toBe(true)` is banned; use `await expect(locator).toBeVisible()`).
- No real credentials or `.env` files committed.

## 3. Verification Gate (Required Before Any Commit)

Run these commands and confirm zero errors before finishing any task:

```bash
npm run format
npm run ci:verify
npm run test:smoke
```
