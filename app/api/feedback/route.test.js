import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as store from '../../../lib/store';

vi.mock('../../../lib/store', () => ({
  readAll: vi.fn(() => []),
  writeAll: vi.fn(),
}));

// ADMIN_KEY env is set to 'test-admin-key' via vitest.config.js
const { GET, POST, DELETE } = await import('./route');

function makeRequest(method, body, headers = {}) {
  return new Request('http://localhost/api/feedback', {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
}

describe('GET /api/feedback', () => {
  it('returns 200 with an array', async () => {
    const res = await GET();
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(Array.isArray(data)).toBe(true);
  });
});

describe('POST /api/feedback', () => {
  beforeEach(() => {
    vi.mocked(store.writeAll).mockClear();
  });

  it('returns 400 for missing name and text', async () => {
    const res = await POST(makeRequest('POST', {}));
    expect(res.status).toBe(400);
  });

  it('returns 400 when name exceeds 100 characters', async () => {
    const res = await POST(makeRequest('POST', { name: 'a'.repeat(101), text: 'valid text' }));
    expect(res.status).toBe(400);
  });

  it('returns 400 when text exceeds 2000 characters', async () => {
    const res = await POST(makeRequest('POST', { name: 'Alice', text: 'a'.repeat(2001) }));
    expect(res.status).toBe(400);
  });

  it('returns 201 with valid input', async () => {
    const res = await POST(makeRequest('POST', { name: 'Alice', text: 'Great app!' }));
    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.name).toBe('Alice');
    expect(data.text).toBe('Great app!');
  });

  it('returns 500 when writeAll throws', async () => {
    vi.mocked(store.writeAll).mockImplementationOnce(() => { throw new Error('disk full'); });
    const res = await POST(makeRequest('POST', { name: 'Bob', text: 'Hello' }));
    expect(res.status).toBe(500);
  });
});

describe('DELETE /api/feedback', () => {
  it('returns 403 with no Authorization header', async () => {
    const res = await DELETE(makeRequest('DELETE', { id: '1' }));
    expect(res.status).toBe(403);
  });

  it('returns 403 with wrong key', async () => {
    const res = await DELETE(makeRequest('DELETE', { id: '1' }, { Authorization: 'Bearer wrong-key' }));
    expect(res.status).toBe(403);
  });

  it('returns 200 with correct Authorization header', async () => {
    const res = await DELETE(makeRequest('DELETE', { id: '1' }, { Authorization: 'Bearer test-admin-key' }));
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
  });
});
