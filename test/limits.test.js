/**
 * This suite checks shared request pacing and replay after HTTP 429.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – Test suites](../README.md#test-suites)
 *
 * @example
 * ```sh
 * node --test test/limits.test.js
 * ```
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Craftnote, CraftnoteError } from 'craftnote';

test('shares pacing and Retry-After across keys and retries the original POST', async () => {
    const calls = [];
    let limitedAt;
    const fetch = async (url, init) => {
        calls.push({ time: performance.now(), url: url.href, ...init });
        if (calls.length === 1) {
            limitedAt = performance.now();
            return new Response('busy', { status: 429, headers: { 'Retry-After': '1' } });
        }
        return Response.json({ ok: true });
    };
    const main = new Craftnote('first', { fetch });
    const other = new Craftnote('second', { fetch });
    const results = await Promise.all([
        main.forProject('p').addEmployeeToProject('user'), other.getProjectStatus(), main.getApiKeyOwner()
    ]);
    assert.equal(results.length, 3);
    assert.equal(calls.length, 4);
    assert.ok(calls[1].time - limitedAt >= 999);
    assert.equal(calls[1].headers.get('X-CN-API-Key'), 'second');
    for (let i = 2; i < calls.length; i++) assert.ok(calls[i].time - calls[i - 1].time >= 330);
    const [first, retry] = calls.filter(call => call.method === 'POST');
    assert.equal(retry.url, first.url);
    assert.equal(retry.body, first.body);
    assert.equal(retry.headers.get('X-CN-API-Key'), 'first');
    assert.notEqual(retry.signal, first.signal);
});

test('replays multipart forms and exposes malformed 429 responses', async () => {
    const forms = [];
    const project = new Craftnote('test', 'p', { fetch: async (_, { body }) => {
        if (!body) return Response.json({ files: [] });
        forms.push(body);
        if (forms.length === 1) return new Response(null, { status: 429, headers: { 'Retry-After': '0' } });
        return Response.json({ id: 'uploaded' });
    } });
    await project.uploadFile('package.json');
    assert.equal(forms.length, 2);
    assert.equal(await forms[0].get('data').text(), await forms[1].get('data').text());
    const client = new Craftnote('test', { fetch: async () => new Response('busy', { status: 429 }) });
    await assert.rejects(client.getProjectStatus(), e => e instanceof CraftnoteError && e.status === 429);
});
