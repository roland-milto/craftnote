import type { Request, Options } from './types.js';
import { CraftnoteError } from './CraftnoteError.js';
import { required } from './required.js';
import { sendRequest } from './sendRequest.js';

/**
 * Create a client-specific transport. It restricts requests to Craftnote, attaches the API key, and parses JSON responses.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – createRequest](../README.md#createrequest)
 *
 * @param apiKey - Server-side Craftnote key sent in the X-CN-API-Key header.
 * @param options - Optional timeout and trusted fetch implementation.
 *
 * @returns An authenticated request function that uses the shared rate limit.
 *
 * @example
 * ```ts
 * const request = createRequest(apiKey, { timeoutMs: 15000 });
 * const owner = await request('/api/v1/company/members/me');
 * ```
 */
export function createRequest(apiKey: string, { timeoutMs = 30000, fetch = globalThis.fetch }: Options): Request {
    required(apiKey);
    if (/[^!-~]/.test(apiKey)) throw new TypeError('Invalid API key');
    if (!Number.isInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 2147483647)
        throw new RangeError('Invalid timeoutMs');

    return async (path, method = 'GET', body, offset) => {
        const origin = 'https://europe-west1-craftnote-live.cloudfunctions.net';
        if (!required(path).startsWith('/api/v1/')) throw new TypeError('Expected /api/v1/ path');
        const url = new URL(path, origin);
        if (url.origin !== origin || !url.pathname.startsWith('/api/v1/'))
            throw new TypeError('Invalid API path');
        if (offset !== undefined) {
            if (!Number.isSafeInteger(offset) || offset < 0) throw new RangeError('Invalid offset');
            url.searchParams.set('offset', String(offset));
        }
        const headers = new Headers({ Accept: 'application/json', 'X-CN-API-Key': apiKey });
        // Let fetch generate the multipart boundary for file and folder uploads.
        const multipart = body instanceof FormData;
        if (body && !multipart) headers.set('Content-Type', 'application/json');
        const response = await sendRequest(fetch, url, {
            method, headers, redirect: 'error',
            body: multipart ? body : JSON.stringify(body)
        }, timeoutMs);
        const text = await response.text();
        let data: unknown;
        if (text.trim()) {
            try {
                data = JSON.parse(text);
            } catch {
                if (response.ok) throw new CraftnoteError('Expected JSON', response.status, text);
                data = text;
            }
        }
        if (!response.ok) throw new CraftnoteError('Craftnote HTTP ' + response.status, response.status, data);
        return data;
    };
}
