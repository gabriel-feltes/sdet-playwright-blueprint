import { expect, test } from '@fixtures/test.fixture';

/**
 * Mid/Senior Pattern (2027): Pre-Authenticated Fixtures & Deterministic Assertions.
 * Notice how neither test contains login boilerplate—`authenticatedInventoryPage`
 * handles authentication cleanly via dependency injection.
 */
test.describe('Product Inventory & Cart State', () => {
  test(
    'adds and removes items while keeping the cart badge synchronized',
    { tag: ['@ui', '@smoke'] },
    async ({ authenticatedInventoryPage }) => {
      await authenticatedInventoryPage.addItemToCart('Sauce Labs Backpack');
      await authenticatedInventoryPage.addItemToCart('Sauce Labs Bike Light');
      await authenticatedInventoryPage.expectCartCount(2);

      await authenticatedInventoryPage.removeItemFromCart('Sauce Labs Backpack');
      await authenticatedInventoryPage.expectCartCount(1);

      await authenticatedInventoryPage.removeItemFromCart('Sauce Labs Bike Light');
      await authenticatedInventoryPage.expectCartCount(0);
    },
  );

  test(
    'sorts products accurately by price from low to high',
    { tag: ['@ui', '@regression'] },
    async ({ authenticatedInventoryPage }) => {
      await authenticatedInventoryPage.sortBy('lohi');

      const displayedPrices = await authenticatedInventoryPage.getVisiblePrices();
      const sortedPrices = [...displayedPrices].sort((a, b) => a - b);

      expect(displayedPrices.length).toBeGreaterThan(0);
      expect(displayedPrices).toEqual(sortedPrices);
    },
  );
});
