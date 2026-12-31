import { buildBookingPayload } from '@factories/booking.factory';
import { expect, test } from '@fixtures/test.fixture';

/**
 * Mid/Senior Pattern (2027): Shift-Left API Contract Validation.
 * Running fast API contract tests with Zod catches breaking backend schema
 * changes before slow browser tests even boot.
 */
test.describe('Booking API Contract & Health', () => {
  test(
    'confirms the Booking API health endpoint responds with 201 Created',
    { tag: ['@api', '@smoke'] },
    async ({ bookingClient }) => {
      const response = await bookingClient.healthCheck();
      expect(response.status()).toBe(201);
    },
  );

  test(
    'validates the booking list and newly created booking against strict Zod schemas',
    { tag: ['@api', '@smoke'] },
    async ({ bookingClient }) => {
      const listResult = await bookingClient.listBookings();
      expect(listResult.status).toBe(200);
      expect(listResult.data.length).toBeGreaterThan(0);

      const payload = buildBookingPayload({ additionalneeds: 'Contract Validation' });
      const created = await bookingClient.createBooking(payload);

      expect(created.status).toBe(200);
      expect(created.data.booking).toEqual(payload);
    },
  );

  test(
    'returns 404 Not Found for a non-existent booking ID',
    { tag: ['@api', '@regression'] },
    async ({ bookingClient }) => {
      const response = await bookingClient.getBookingRaw(999_999_999);
      expect(response.status()).toBe(404);
    },
  );
});
