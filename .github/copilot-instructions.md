# GitHub Copilot Instructions

Follow `AGENTS.md` as the single source of truth for this repository.

## Quick Guardrails

- Always import `{ test, expect }` from `@fixtures/test.fixture`.
- Always use `testIdAttribute: 'data-test'` via `getByTestId()` or semantic `getByRole()` locators.
- Always parse API responses through Zod schemas in `src/schemas/` and build request payloads via `src/factories/`.
- Always use native Playwright tags (`{ tag: ['@ui', '@smoke'] }`) and web-first assertions.
- Never generate `page.waitForTimeout()`, XPath selectors, raw `process.env` reads, or `BasePage` inheritance.
- When adding custom Page Object assertion helpers (`expect*`), register them in `eslint.config.mjs` under `playwright/expect-expect` (`assertFunctionNames`).
- Validate every change with `npm run format && npm run ci:verify`.
