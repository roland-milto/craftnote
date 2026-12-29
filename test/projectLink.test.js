/**
 * This suite checks the project deep link endpoint and invalid responses.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – Test suites](../README.md#test-suites)
 *
 * @example
 * ```sh
 * node --test test/projectLink.test.js
 * ```
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Craftnote } from 'craftnote';

test('gets both links for the bound project only', async () => {
    const links = {
        webLink: 'https://app.mycraftnote.de/#/project?id=a%2Fb',
        appDeepLink: 'mycrafty://project?id=a%2Fb'
    };
    const client = new Craftnote('test', { fetch: async (url, init) => {
        assert.equal(init.method, 'GET');
        assert.equal(url.pathname, '/api/v1/projects/a%2Fb/deeplink');
        return Response.json(links);
    } });
    await assert.rejects(client.getProjectLink(), /Project ID required/);
    assert.deepEqual(await client.forProject('a/b').getProjectLink(), links);
});

test('rejects incomplete project links', async () => {
    const project = new Craftnote('test', 'p', {
        fetch: async () => Response.json({ webLink: 'https://app.mycraftnote.de/' })
    });
    await assert.rejects(project.getProjectLink(), /appDeepLink/);
});
