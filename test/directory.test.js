/**
 * This suite checks local file traversal, parent IDs, image reuse and uploaded bytes.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – Test suites](../README.md#test-suites)
 *
 * @example
 * ```sh
 * node --test test/directory.test.js
 * ```
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Craftnote } from 'craftnote';

test('copies files and empty folders relative to the selected destination', async t => {
    const root = await mkdtemp(join(tmpdir(), 'craftnote-test-'));
    t.after(() => rm(root, { recursive: true, force: true }));
    await mkdir(join(root, 'Plans', 'Empty'), { recursive: true });
    await writeFile(join(root, 'Plans', 'photo.JPG'), Buffer.from([0, 255, 7]));
    await writeFile(join(root, 'photo.JPG'), 'existing');
    await writeFile(join(root, '.hidden'), 'hidden');

    let lists = 0;
    const writes = [];
    const client = new Craftnote('test', { fetch: async (url, { body }) => {
        assert.equal(url.pathname, '/api/v1/projects/p/files');
        if (!body) {
            lists++;
            return Response.json({ files: [
                { id: 'existing', type: 'IMAGE', name: 'photo.JPG', folderId: 'target' }
            ] });
        }
        const file = body.get('data');
        const name = file?.name ?? body.get('name');
        writes.push([name, body.get('folderId')]);
        if (name === 'photo.JPG') {
            assert.equal(file.type, 'image/jpeg');
            assert.deepEqual([...new Uint8Array(await file.arrayBuffer())], [0, 255, 7]);
        }
        return Response.json({ id: name });
    } });
    await assert.rejects(client.uploadDirectory(root), /Project ID required/);
    const project = client.forProject('p');
    await assert.rejects(project.uploadDirectory(join(root, 'photo.JPG')), TypeError);
    const result = await project.uploadDirectory(root, 'target');
    assert.equal(lists, 1);
    assert.deepEqual(writes.sort(), [
        ['Plans', 'target'], ['Empty', 'Plans'], ['photo.JPG', 'Plans'], ['.hidden', 'target']
    ].sort());
    assert.equal(result.folders.Plans.children.Empty.id, 'Empty');
    assert.deepEqual(result.existing, [{ path: 'photo.JPG', id: 'existing' }]);
    assert.deepEqual(result.uploaded.map(file => file.path).sort(), ['.hidden', join('Plans', 'photo.JPG')]);
    const image = await project.uploadFile(join(root, 'photo.JPG'), 'target', 'image/jpeg');
    assert.equal(image.id, 'existing');
    assert.equal(image.type, 'IMAGE');
    assert.equal(writes.length, 4);
});
