import { buildBookingPayload } from '@factories/booking.factory';
import { expect, test } from '@fixtures/test.fixture';

/**
 * Mid/Senior Pattern (2027): Self-Cleaning Stateful CRUD Lifecycle.
 * Each test creates its own isolated record via the Data Factory, exercises
 * full/partial mutations with an injected auth token, and deletes its own data
 * in a `finally` block so parallel runs never pollute shared environments.
 */
test.describe('Booking API CRUD Lifecycle', () => {
  test(
    'creates, retrieves, updates, and deletes a booking end-to-end',
    { tag: ['@api', '@regression'] },
    async ({ bookingClient, authToken }) => {
      const initialPayload = buildBookingPayload({ depositpaid: true });
      const created = await bookingClient.createBooking(initialPayload);
      const bookingId = created.data.bookingid;

      expect(created.status).toBe(200);

      try {
        const fetched = await bookingClient.getBooking(bookingId);
        expect(fetched.status).toBe(200);
        expect(fetched.data).toEqual(initialPayload);

        const fullUpdatePayload = buildBookingPayload({
          firstname: 'UpdatedName',
          totalprice: 999,
        });
        const updated = await bookingClient.updateBooking(bookingId, fullUpdatePayload, authToken);
        expect(updated.status).toBe(200);
        expect(updated.data).toEqual(fullUpdatePayload);

        const patched = await bookingClient.partialUpdateBooking(
          bookingId,
          { additionalneeds: 'Late Checkout Confirmed' },
          authToken,
        );
        expect(patched.status).toBe(200);
        expect(patched.data.additionalneeds).toBe('Late Checkout Confirmed');
        expect(patched.data.firstname).toBe('UpdatedName');
      } finally {
        const deleted = await bookingClient.deleteBooking(bookingId, authToken);
        expect(deleted.status()).toBe(201);
      }

      const postDeleteLookup = await bookingClient.getBookingRaw(bookingId);
      expect(postDeleteLookup.status()).toBe(404);
    },
  );

  test(
    'rejects unauthorized booking deletion with 403 Forbidden',
    { tag: ['@api', '@regression'] },
    async ({ bookingClient, authToken }) => {
      const created = await bookingClient.createBooking(buildBookingPayload());
      const bookingId = created.data.bookingid;

      try {
        const unauthorizedDelete = await bookingClient.deleteBooking(bookingId, 'invalid-token');
        expect(unauthorizedDelete.status()).toBe(403);
      } finally {
        await bookingClient.deleteBooking(bookingId, authToken);
      }
    },
  );
});
