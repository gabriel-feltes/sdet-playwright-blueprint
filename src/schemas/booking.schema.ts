import { z } from 'zod';

/**
 * Mid/Senior Pattern (2027): Single Source of Truth for Types & Runtime Contracts.
 * TypeScript interfaces vanish at runtime; Zod schemas validate actual API payloads
 * during test execution AND infer static TypeScript types via `z.infer`.
 * If a backend deployment silently changes `totalprice` from number to string,
 * these schemas catch the contract drift immediately.
 */
const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const bookingDatesSchema = z.object({
  checkin: z.string().regex(isoDateRegex, 'checkin must be YYYY-MM-DD'),
  checkout: z.string().regex(isoDateRegex, 'checkout must be YYYY-MM-DD'),
});

export const bookingPayloadSchema = z.object({
  firstname: z.string().min(1),
  lastname: z.string().min(1),
  totalprice: z.number().int().nonnegative(),
  depositpaid: z.boolean(),
  bookingdates: bookingDatesSchema,
  additionalneeds: z.string().optional(),
});

export const createBookingResponseSchema = z.object({
  bookingid: z.number().int().positive(),
  booking: bookingPayloadSchema,
});

export const bookingSummaryItemSchema = z.object({
  bookingid: z.number().int().positive(),
});

export const bookingListResponseSchema = z.array(bookingSummaryItemSchema);

export const authTokenResponseSchema = z.object({
  token: z.string().min(1),
});

export type BookingDates = z.infer<typeof bookingDatesSchema>;
export type BookingPayload = z.infer<typeof bookingPayloadSchema>;
export type CreateBookingResponse = z.infer<typeof createBookingResponseSchema>;
export type AuthTokenResponse = z.infer<typeof authTokenResponseSchema>;
