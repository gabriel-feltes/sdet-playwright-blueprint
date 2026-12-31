import { expect, type Locator, type Page } from '@playwright/test';

export type InventorySortOption = 'az' | 'za' | 'lohi' | 'hilo';

/**
 * Mid/Senior Pattern (2027): Scoped Locators & Domain-Driven Assertions.
 * Uses Playwright's `.filter()` chaining instead of brittle XPath or index-based CSS
 * selectors, keeping tests resilient even when product order or DOM wrappers change.
 */
export class InventoryPage {
  readonly pageTitle: Locator;
  readonly inventoryItems: Locator;
  readonly sortDropdown: Locator;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;

  constructor(private readonly page: Page) {
    this.pageTitle = page.getByTestId('title');
    this.inventoryItems = page.getByTestId('inventory-item');
    this.sortDropdown = page.getByTestId('product-sort-container');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.cartLink = page.getByTestId('shopping-cart-link');
  }

  private getProductCard(productName: string): Locator {
    return this.inventoryItems.filter({ hasText: productName });
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/\/inventory\.html$/);
    await expect(this.pageTitle).toHaveText('Products');
  }

  async addItemToCart(productName: string): Promise<void> {
    const card = this.getProductCard(productName);
    await card.getByRole('button', { name: /add to cart/i }).click();
  }

  async removeItemFromCart(productName: string): Promise<void> {
    const card = this.getProductCard(productName);
    await card.getByRole('button', { name: /remove/i }).click();
  }

  async sortBy(option: InventorySortOption): Promise<void> {
    await this.sortDropdown.selectOption(option);
  }

  async getVisiblePrices(): Promise<number[]> {
    const rawPrices = await this.page.getByTestId('inventory-item-price').allInnerTexts();
    return rawPrices.map((priceText) => Number.parseFloat(priceText.replace('$', '')));
  }

  async expectCartCount(count: number): Promise<void> {
    if (count === 0) {
      await expect(this.cartBadge).toBeHidden();
      return;
    }
    await expect(this.cartBadge).toHaveText(String(count));
  }
}
