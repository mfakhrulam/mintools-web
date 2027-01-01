import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, DEFAULT_API_URL, apiFetch, getApiBaseUrl } from '@/shared/api/http';

const originalFetch = globalThis.fetch;
const originalApiUrl = process.env.NEXT_PUBLIC_API_URL;

afterEach(() => {
  vi.unstubAllGlobals();
  if (originalApiUrl === undefined) delete process.env.NEXT_PUBLIC_API_URL;
  else process.env.NEXT_PUBLIC_API_URL = originalApiUrl;
  expect(globalThis.fetch).toBe(originalFetch);
});

describe('apiFetch (lapisan server state, belum dipakai fitur inti)', () => {
  it('memakai default http://127.0.0.1:8080 bila env kosong', () => {
    delete process.env.NEXT_PUBLIC_API_URL;
    expect(getApiBaseUrl()).toBe(DEFAULT_API_URL);
    expect(getApiBaseUrl()).toBe('http://127.0.0.1:8080');
    process.env.NEXT_PUBLIC_API_URL = '   ';
    expect(getApiBaseUrl()).toBe(DEFAULT_API_URL);
  });

  it('NEXT_PUBLIC_API_URL dipangkas garis miring di ujungnya', () => {
    process.env.NEXT_PUBLIC_API_URL = 'https://api.mintools.id///';
    expect(getApiBaseUrl()).toBe('https://api.mintools.id');
  });

  it('menggabungkan base URL + path dan mengirim body JSON', async () => {
    process.env.NEXT_PUBLIC_API_URL = 'http://127.0.0.1:9090/';
    const fetchMock = vi.fn(async () => {
      return new Response(JSON.stringify({ id: 'inv-1' }), {
        status: 201,
        headers: { 'content-type': 'application/json' },
      });
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await apiFetch<{ id: string }>('/invoices', {
      method: 'POST',
      body: { number: 'INV-1' },
    });
    expect(result).toEqual({ id: 'inv-1' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('http://127.0.0.1:9090/invoices');
    expect(init.method).toBe('POST');
    const headers = init.headers as Headers;
    expect(headers.get('accept')).toBe('application/json');
    expect(headers.get('content-type')).toBe('application/json');
    expect(init.body).toBe('{"number":"INV-1"}');
  });

  it('tidak menimpa Accept/Content-Type yang diberikan pemanggil', async () => {
    const fetchMock = vi.fn(async () => new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);
    const result = await apiFetch<null>('https://contoh.test/item', {
      method: 'PUT',
      headers: { Accept: 'text/plain', 'Content-Type': 'application/vnd.test+json' },
      body: { a: 1 },
    });
    expect(result).toBeNull();
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://contoh.test/item');
    const headers = init.headers as Headers;
    expect(headers.get('accept')).toBe('text/plain');
    expect(headers.get('content-type')).toBe('application/vnd.test+json');
  });

  it('melempar ApiError dengan pesan dari body JSON saat respons gagal', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(JSON.stringify({ message: 'Nomor invoice sudah dipakai.' }), {
          status: 422,
          headers: { 'content-type': 'application/json' },
        }),
      ),
    );
    const promise = apiFetch('/invoices', { method: 'POST', body: {} });
    await expect(promise).rejects.toBeInstanceOf(ApiError);
    await expect(promise).rejects.toMatchObject({
      status: 422,
      message: 'Nomor invoice sudah dipakai.',
      body: { message: 'Nomor invoice sudah dipakai.' },
    });
  });

  it('memakai teks respons sebagai pesan error non-JSON', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('Bad gateway', { status: 502, headers: { 'content-type': 'text/plain' } })),
    );
    await expect(apiFetch('/health')).rejects.toMatchObject({
      name: 'ApiError',
      status: 502,
      message: 'Bad gateway',
    });
  });

  it('error jaringan menjadi ApiError status 0; AbortError diteruskan', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('fetch failed');
      }),
    );
    await expect(apiFetch('/health')).rejects.toMatchObject({
      name: 'ApiError',
      status: 0,
      message: 'Tidak dapat terhubung ke server mintools.',
    });

    const abort = new DOMException('The operation was aborted.', 'AbortError');
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw abort;
      }),
    );
    await expect(apiFetch('/health')).rejects.toBe(abort);
  });
});
