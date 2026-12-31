import { faker } from '@faker-js/faker';
import type { BookingPayload } from '@schemas/booking.schema';

/**
 * Mid/Senior Pattern (2027): Data Factory with Partial Overrides.
 * Hardcoded test payloads create collisions when tests run in parallel.
 * A factory generates isolated, realistic data per test while letting each spec
 * override only the specific fields relevant to its assertion (high signal-to-noise).
 */
function formatIsoDate(date: Date): string {
  return date.toISOString().split('T')[0] ?? '2027-06-01';
}

export function buildBookingPayload(overrides: Partial<BookingPayload> = {}): BookingPayload {
  const checkinDate = faker.date.soon({ days: 14 });
  const checkoutDate = new Date(checkinDate.getTime() + 4 * 24 * 60 * 60 * 1000);

  return {
    firstname: faker.person.firstName(),
    lastname: faker.person.lastName(),
    totalprice: faker.number.int({ min: 100, max: 2500 }),
    depositpaid: faker.datatype.boolean(),
    bookingdates: {
      checkin: formatIsoDate(checkinDate),
      checkout: formatIsoDate(checkoutDate),
    },
    additionalneeds: faker.helpers.arrayElement([
      'Breakfast',
      'Late Checkout',
      'Airport Shuttle',
      'Quiet Room',
    ]),
    ...overrides,
  };
}
