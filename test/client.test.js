/**
 * This suite covers authentication, pagination, project binding, writes and folder trees.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – Test suites](../README.md#test-suites)
 *
 * @example
 * ```sh
 * node --test test/client.test.js
 * ```
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Craftnote, CraftnoteError } from 'craftnote';
import { readFile } from 'node:fs/promises';

test('isolates keys and rejects foreign URLs', async () => {
    assert.throws(() => new Craftnote(' '), TypeError);
    const fetch = async (url, init) => {
        assert.equal(url.pathname, '/api/v1/company/members/me');
        assert.equal(init.redirect, 'error');
        return Response.json(init.headers.get('X-CN-API-Key'));
    };
    const a = new Craftnote('first', { fetch });
    const b = new Craftnote('second', { fetch });
    assert.deepEqual(await Promise.all([a.getApiKeyOwner(), b.getApiKeyOwner()]), ['first', 'second']);
    await assert.rejects(a.get('https://example.com'), TypeError);
});

test('keeps filters and final page', async () => {
    const client = new Craftnote('test', { fetch: async url => {
        assert.equal(url.searchParams.get('filter'), 'a');
        const offset = Number(url.searchParams.get('offset'));
        return Response.json({ items: offset === 0 ? Array(100).fill(1) : [offset] });
    } });
    const items = await client.getAll('/api/v1/projects?filter=a', 'items');
    assert.equal(items.length, 101);
    assert.equal(items.at(-1), 100);
});

test('preserves non-JSON HTTP errors', async () => {
    const client = new Craftnote('test', { fetch: async () => new Response('busy', { status: 503 }) });
    await assert.rejects(client.getProjectStatus(), e =>
        e instanceof CraftnoteError && e.status === 503 && e.body === 'busy');
});

test('creates and updates projects and adds members', async () => {
    const calls = [];
    const client = new Craftnote('test', { fetch: async (url, init) => {
        calls.push([init.method, url.pathname, JSON.parse(init.body)]);
        return new Response(null, { status: 204 });
    } });
    assert.equal(await client.putProject({ name: 'Köln' }), undefined);
    await client.forProject('a/b').putProjectFolder({ name: 'B' });
    await client.forProject('p').addEmployeeToProject('u');
    assert.deepEqual(calls, [
        ['POST', '/api/v1/projects', { name: 'Köln', projectType: 'PROJECT' }],
        ['PUT', '/api/v1/projects/a%2Fb', { name: 'B', projectType: 'FOLDER' }],
        ['POST', '/api/v1/projects/p/members', { userId: 'u' }]
    ]);
});

test('reuses folders within the same parent only', async () => {
    const parents = [];
    const client = new Craftnote('test', { fetch: async (_, { body }) => {
        if (!body) return Response.json({ files: [{ type: 'FOLDER', name: 'A', id: 'a' }] });
        parents.push(body.get('folderId'));
        return Response.json({ id: String(parents.length) }, { status: 201 });
    } });
    const result = await client.forProject('p').createFolderStructure({ A: { X: {} }, B: { X: {} } });
    assert.deepEqual(result, {
        A: { id: 'a', children: { X: { id: '1', children: {} } } },
        B: { id: '2', children: { X: { id: '3', children: {} } } }
    });
    assert.deepEqual(parents, ['a', null, '2']);
});

test('skips file placeholders at every level and preserves the input for later uploads', async () => {
    const calls = [];
    const project = new Craftnote('test', 'p', { fetch: async (_, { body }) => {
        calls.push(body ? [body.get('type'), body.get('name'), body.get('folderId')] : 'list');
        return Response.json(body ? { id: String(calls.length) } : { files: [] });
    } });
    assert.deepEqual(await project.createFolderStructure({ 'root.pdf': null }), {});
    assert.deepEqual(calls, []);
    const tree = { README: null, '1. Plans': { Drafts: { 'plan.pdf': null }, 'notes.txt': null } };
    const original = structuredClone(tree);
    assert.deepEqual(await project.createFolderStructure(tree), {
        '1. Plans': { id: '2', children: { Drafts: { id: '3', children: {} } } }
    });
    assert.deepEqual(calls, ['list', ['FOLDER', '1. Plans', null], ['FOLDER', 'Drafts', '2']]);
    assert.deepEqual(tree, original);
});

test('uploads exact file bytes', async () => {
    const client = new Craftnote('test', { fetch: async (_, { body }) => {
        if (!body) return Response.json({ files: [] });
        const file = body.get('data');
        assert.equal(file.name, 'package.json');
        assert.deepEqual(Buffer.from(await file.arrayBuffer()), await readFile('package.json'));
        return Response.json({ id: 'file' });
    } });
    assert.equal((await client.forProject('p').uploadFile('package.json', undefined, 'application/json')).id, 'file');
});

test('project operations require a binding and valid JSON before any request', async () => {
    let calls = 0;
    const client = new Craftnote('test', { fetch: async () => { calls++; throw Error(); } });
    assert.throws(() => client.forProject(' '), TypeError);
    for (const call of [client.getProject, client.createFolder, client.createFolderStructure,
        client.uploadFile, client.addEmployeeToProject]) await assert.rejects(call(), /Project ID required/);
    const project = client.forProject('p');
    const cycle = {};
    cycle.child = cycle;
    for (const invalid of [[], null, cycle, { A: {}, B: { X: [] } }, { ' ': {} }]) {
        await assert.rejects(project.createFolderStructure(invalid), TypeError);
    }
    assert.deepEqual(await project.createFolderStructure({}), {});
    assert.equal(calls, 0);
});

test('direct and derived bindings remain independent of main client', async () => {
    const options = { fetch: async (url, init) => Response.json([init.method, url.pathname]) };
    const main = new Craftnote('test', options);
    const a = new Craftnote('test', 'a', options);
    const b = main.forProject('b');
    assert.deepEqual(await Promise.all([a.getProject(), b.putProject({ name: 'B' }),
        main.putProject({ name: 'C' })]), [
        ['GET', '/api/v1/projects/a'], ['PUT', '/api/v1/projects/b'], ['POST', '/api/v1/projects']
    ]);
});
