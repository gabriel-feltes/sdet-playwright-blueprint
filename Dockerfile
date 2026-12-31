# Mid/Senior Pattern (2027): Pinned Official Playwright Image + Non-Root Execution.
# Pinning the exact Playwright image tag (`v1.66.1-noble`) guarantees browser binary
# parity with `package.json`, eliminates slow `playwright install` steps during builds,
# and prevents "works on my machine" OS font/rendering drift.
FROM mcr.microsoft.com/playwright:v1.66.1-noble

WORKDIR /app

# Copy lockfiles first to maximize Docker layer caching when only test files change
COPY package.json package-lock.json* ./

# Deterministic dependency installation; skips downloading browsers already baked into the image
ENV PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
RUN npm ci

# Copy framework source, configs, and test suites
COPY tsconfig.json playwright.config.ts eslint.config.mjs .prettierrc ./
COPY src ./src
COPY tests ./tests

# Pre-create report directories owned by non-root user `pwuser` (built into Playwright image)
RUN mkdir -p playwright-report test-results allure-results blob-report \
  && chown -R pwuser:pwuser /app

USER pwuser

ENV CI=true
ENV TEST_ENV=staging

CMD ["npx", "playwright", "test"]
