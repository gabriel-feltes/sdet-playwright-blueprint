import { expect, type Locator, type Page } from '@playwright/test';

/**
 * Mid/Senior Pattern (2027): Composition-First Page Object Model.
 * Avoids deep `BasePage` inheritance hierarchies. Exposes readonly semantic locators
 * (leveraging `testIdAttribute: 'data-test'`) and high-level business actions rather
 * than low-level click/fill wrappers.
 */
export class LoginPage {
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorBanner: Locator;

  constructor(private readonly page: Page) {
    this.usernameInput = page.getByTestId('username');
    this.passwordInput = page.getByTestId('password');
    this.loginButton = page.getByTestId('login-button');
    this.errorBanner = page.getByTestId('error');
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
    await expect(this.loginButton).toBeVisible();
  }

  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  async expectErrorMessage(expectedSubstring: string): Promise<void> {
    await expect(this.errorBanner).toBeVisible();
    await expect(this.errorBanner).toContainText(expectedSubstring);
  }
}
