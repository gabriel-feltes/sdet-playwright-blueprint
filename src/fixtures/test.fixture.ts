import { test as base, expect } from '@playwright/test';
import { BookingClient } from '@api/BookingClient';
import { env } from '@config/env';
import { InventoryPage } from '@pages/InventoryPage';
import { LoginPage } from '@pages/LoginPage';

/**
 * Mid/Senior Pattern (2027): Playwright Custom Fixtures (Dependency Injection).
 * Replaces repetitive `beforeEach` hooks and shared mutable `let` variables.
 * Fixtures are lazy-initialized (an API test never instantiates `LoginPage`),
 * cleanly isolated per worker/test, and automatically torn down on completion.
 */
interface FrameworkFixtures {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  authenticatedInventoryPage: InventoryPage;
  bookingClient: BookingClient;
  authToken: string;
}

export const test = base.extend<FrameworkFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },

  /**
   * Composable Fixture: Reuses `loginPage` and `inventoryPage` to hand tests
   * a ready-to-use authenticated session without duplicating login steps.
   */
  authenticatedInventoryPage: async ({ loginPage, inventoryPage }, use) => {
    await loginPage.goto();
    await loginPage.login(env.SAUCE_STANDARD_USER, env.SAUCE_PASSWORD);
    await inventoryPage.expectLoaded();
    await use(inventoryPage);
  },

  bookingClient: async ({ request }, use) => {
    await use(new BookingClient(request));
  },

  authToken: async ({ bookingClient }, use) => {
    const token = await bookingClient.createAuthToken(env.API_AUTH_USERNAME, env.API_AUTH_PASSWORD);
    await use(token);
  },
});

export { expect };
