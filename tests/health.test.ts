import { describe, expect, it } from 'vitest';
import { GET } from '../app/api/health/route';
import { HealthResponse } from '../src/health';

describe('GET /api/health', () => {
  it('returns a valid health response', async () => {
    const before = Date.now();
    const response = await GET();
    const body: unknown = await response.json();

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('application/json');

    const parsed = HealthResponse.safeParse(body);
    expect(parsed.success).toBe(true);

    if (parsed.success) {
      expect(Date.parse(parsed.data.timestamp)).toBeGreaterThanOrEqual(
        before - 1000,
      );
    }
  });

  it('rejects a response without timestamp', () => {
    expect(HealthResponse.safeParse({ status: 'ok' }).success).toBe(false);
  });
});