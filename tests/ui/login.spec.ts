import { env } from '@config/env';
import { test } from '@fixtures/test.fixture';

/**
 * Mid/Senior Pattern (2027): Native Playwright Tags + Clean AAA Structure.
 * Tags (`@ui`, `@smoke`, `@regression`) let CI execute critical auth checks
 * in seconds on every PR while reserving negative/edge matrices for full runs.
 */
test.describe('Authentication Flows', () => {
  test(
    'allows a standard user to sign in and reach the product catalog',
    { tag: ['@ui', '@smoke'] },
    async ({ loginPage, inventoryPage }) => {
      await loginPage.goto();
      await loginPage.login(env.SAUCE_STANDARD_USER, env.SAUCE_PASSWORD);
      await inventoryPage.expectLoaded();
    },
  );

  test(
    'blocks a locked-out user with a clear domain error message',
    { tag: ['@ui', '@regression'] },
    async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.login(env.SAUCE_LOCKED_OUT_USER, env.SAUCE_PASSWORD);
      await loginPage.expectErrorMessage('Sorry, this user has been locked out.');
    },
  );

  test(
    'rejects invalid credentials without leaking internal auth details',
    { tag: ['@ui', '@regression'] },
    async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.login(env.SAUCE_STANDARD_USER, 'wrong_password_2027');
      await loginPage.expectErrorMessage('Username and password do not match');
    },
  );
});
