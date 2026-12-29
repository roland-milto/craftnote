import { setTimeout as sleep } from 'node:timers/promises';

// All keys may belong to one company. Share one queue across clients in this module.
let tail = Promise.resolve();
let nextStart = 0;
const spacing = Math.ceil(1000 / 3);

/**
 * Space request starts across clients. On HTTP 429 with a numeric Retry-After, pause the queue and retry with a fresh timeout.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – sendRequest](../README.md#sendrequest)
 *
 * @param fetch - Trusted HTTP implementation supplied by the client.
 * @param url - Validated Craftnote endpoint with query parameters.
 * @param init - Method, headers and replayable JSON or multipart body.
 * @param timeoutMs - Maximum time per attempt in milliseconds, excluding queue delays.
 *
 * @returns The response for the caller to parse, including errors without a usable retry delay.
 *
 * @example
 * ```ts
 * const response = await sendRequest(fetch, url, { method: 'GET', headers }, 30000);
 * ```
 */
export async function sendRequest(fetch: typeof globalThis.fetch, url: URL, init: RequestInit, timeoutMs: number) {
    while (true) {
        const previous = tail;
        let release!: () => void;
        tail = new Promise<void>(resolve => { release = resolve; });
        await previous;
        try {
            while (performance.now() < nextStart) {
                await sleep(Math.min(2147483647, Math.ceil(nextStart - performance.now())));
            }
            nextStart = performance.now() + spacing;
            // Start the timeout after queueing. Each attempt gets a fresh signal.
            const response = await fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
            if (response.status !== 429) return response;

            const header = response.headers.get('Retry-After')?.trim();
            if (!header || !/^\d+(?:\.\d+)?$/.test(header)) return response;
            const delay = Math.ceil(Number(header) * 1000);
            if (!Number.isSafeInteger(delay)) return response;
            nextStart = Math.max(nextStart, performance.now() + delay);
            await response.body?.cancel();
        } finally {
            release();
        }
    }
}
