import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

/**
 * Mid/Senior Pattern (2027): Profile-Driven k6 Tests with Explicit SLO Thresholds.
 * - Supports both `smoke` (fast CI sanity check) and `load` (ramped traffic) via env var.
 * - Defines hard pass/fail `thresholds` (SLOs): if p95 latency or error rate regresses,
 *   k6 exits with a non-zero status code and fails the pipeline automatically.
 * - Keeps VU counts respectful for the public Restful-Booker demo instance while
 *   demonstrating full production structure (custom metrics, checks, think-time).
 */
const BASE_URL = __ENV.API_BASE_URL || 'https://restful-booker.herokuapp.com';
const PROFILE = __ENV.TEST_PROFILE || 'smoke';

const bookingCreateDuration = new Trend('booking_create_duration', true);
const businessErrorRate = new Rate('business_error_rate');

const PROFILES = {
  smoke: {
    vus: 2,
    duration: '15s',
  },
  load: {
    stages: [
      { duration: '15s', target: 5 },
      { duration: '30s', target: 5 },
      { duration: '15s', target: 0 },
    ],
  },
};

export const options = {
  ...(PROFILES[PROFILE] || PROFILES.smoke),
  thresholds: {
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<1500'],
    booking_create_duration: ['p(95)<1800'],
    business_error_rate: ['rate<0.05'],
  },
  summaryTrendStats: ['avg', 'min', 'med', 'p(90)', 'p(95)', 'max'],
};

const JSON_HEADERS = {
  'Content-Type': 'application/json',
  Accept: 'application/json',
};

export default function () {
  group('01 - Health Check & Listing', () => {
    const pingRes = http.get(`${BASE_URL}/ping`);
    const pingOk = check(pingRes, {
      'ping returns 201': (r) => r.status === 201,
    });
    businessErrorRate.add(!pingOk);

    const listRes = http.get(`${BASE_URL}/booking`, { headers: JSON_HEADERS });
    const listOk = check(listRes, {
      'list bookings returns 200': (r) => r.status === 200,
      'list bookings body is non-empty JSON array': (r) => {
        try {
          const parsed = r.json();
          return Array.isArray(parsed) && parsed.length > 0;
        } catch {
          return false;
        }
      },
    });
    businessErrorRate.add(!listOk);
  });

  group('02 - Create & Verify Booking', () => {
    const payload = JSON.stringify({
      firstname: `PerfUser_${__VU}`,
      lastname: `Iter_${__ITER}`,
      totalprice: 250,
      depositpaid: true,
      bookingdates: {
        checkin: '2027-08-01',
        checkout: '2027-08-05',
      },
      additionalneeds: 'k6 Load Verification',
    });

    const createRes = http.post(`${BASE_URL}/booking`, payload, {
      headers: JSON_HEADERS,
    });

    bookingCreateDuration.add(createRes.timings.duration);

    const createOk = check(createRes, {
      'create booking returns 200': (r) => r.status === 200,
      'create response includes bookingid': (r) => {
        try {
          return typeof r.json('bookingid') === 'number';
        } catch {
          return false;
        }
      },
    });
    businessErrorRate.add(!createOk);
  });

  sleep(1);
}
