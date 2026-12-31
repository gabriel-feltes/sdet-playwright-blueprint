import type { APIRequestContext, APIResponse } from '@playwright/test';
import {
  authTokenResponseSchema,
  bookingListResponseSchema,
  bookingPayloadSchema,
  createBookingResponseSchema,
  type BookingPayload,
  type CreateBookingResponse,
} from '@schemas/booking.schema';

/**
 * Mid/Senior Pattern (2027): Typed Service/API Client with Contract Assertions.
 * Decouples HTTP transport details (endpoints, auth cookies, headers, schema parsing)
 * from test specs. Specs read like business workflows, while schema parsing guarantees
 * every successful response strictly matches its Zod contract.
 */
export interface ApiResult<T> {
  status: number;
  data: T;
  raw: APIResponse;
}

export class BookingClient {
  constructor(private readonly request: APIRequestContext) {}

  async healthCheck(): Promise<APIResponse> {
    return this.request.get('/ping');
  }

  async createAuthToken(username: string, password: string): Promise<string> {
    const response = await this.request.post('/auth', {
      data: { username, password },
    });

    if (!response.ok()) {
      throw new Error(`Authentication failed with HTTP ${response.status()}`);
    }

    const body: unknown = await response.json();
    const parsed = authTokenResponseSchema.parse(body);
    return parsed.token;
  }

  async listBookings(): Promise<ApiResult<{ bookingid: number }[]>> {
    const raw = await this.request.get('/booking');
    const body: unknown = await raw.json();
    const data = bookingListResponseSchema.parse(body);
    return { status: raw.status(), data, raw };
  }

  async getBookingRaw(bookingId: number): Promise<APIResponse> {
    return this.request.get(`/booking/${bookingId}`);
  }

  async getBooking(bookingId: number): Promise<ApiResult<BookingPayload>> {
    const raw = await this.getBookingRaw(bookingId);
    const body: unknown = await raw.json();
    const data = bookingPayloadSchema.parse(body);
    return { status: raw.status(), data, raw };
  }

  async createBooking(payload: BookingPayload): Promise<ApiResult<CreateBookingResponse>> {
    const raw = await this.request.post('/booking', { data: payload });
    const body: unknown = await raw.json();
    const data = createBookingResponseSchema.parse(body);
    return { status: raw.status(), data, raw };
  }

  async updateBooking(
    bookingId: number,
    payload: BookingPayload,
    token: string,
  ): Promise<ApiResult<BookingPayload>> {
    const raw = await this.request.put(`/booking/${bookingId}`, {
      headers: { Cookie: `token=${token}` },
      data: payload,
    });
    const body: unknown = await raw.json();
    const data = bookingPayloadSchema.parse(body);
    return { status: raw.status(), data, raw };
  }

  async partialUpdateBooking(
    bookingId: number,
    patch: Partial<BookingPayload>,
    token: string,
  ): Promise<ApiResult<BookingPayload>> {
    const raw = await this.request.patch(`/booking/${bookingId}`, {
      headers: { Cookie: `token=${token}` },
      data: patch,
    });
    const body: unknown = await raw.json();
    const data = bookingPayloadSchema.parse(body);
    return { status: raw.status(), data, raw };
  }

  async deleteBooking(bookingId: number, token: string): Promise<APIResponse> {
    return this.request.delete(`/booking/${bookingId}`, {
      headers: { Cookie: `token=${token}` },
    });
  }
}
