import { lstat, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { required } from '../required.js';
import type { DirectoryResult, Request } from '../types.js';
import { ensureEntry } from './ensureEntry.js';
import { listFiles } from './listFiles.js';
import { fileMimeType } from './fileMimeType.js';
import { storeFolder } from './storeFolder.js';

/**
 * Copy the contents of a local directory, including hidden files and empty folders. Skip links and special files. Existing documents are preserved.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – uploadDirectory](../../README.md#uploaddirectory)
 *
 * @param request - Authenticated request function for the current client.
 * @param projectId - Craftnote ID of the bound project or project folder.
 * @param directory - Local source directory. Its contents are copied directly into the destination.
 * @param folderId - Destination folder ID. Omit to use the project root.
 *
 * @returns Folder IDs and separate lists of uploaded, existing and skipped paths.
 *
 * @example
 * ```ts
 * const result = await project.uploadDirectory('./site-records');
 * console.log(result.uploaded.length);
 * ```
 */
export async function uploadDirectory(request: Request, projectId: string, directory: string,
    folderId?: string): Promise<DirectoryResult> {
    const root = resolve(required(directory));
    if (folderId !== undefined) required(folderId);
    if (!(await lstat(root)).isDirectory()) throw new TypeError('Expected a local directory');

    const result: DirectoryResult = { folders: {}, uploaded: [], existing: [], skipped: [] };
    // Share one paginated snapshot across all levels instead of listing for every file.
    const entries = await listFiles(request, projectId);
    const stack = [{ path: '', parent: folderId, folders: result.folders }];
    while (stack.length) {
        const current = stack.pop()!;
        const items = await readdir(join(root, current.path), { withFileTypes: true });
        for (const item of items) {
            const name = item.name;
            const path = join(current.path, name);
            if (item.isDirectory()) {
                const folder = await ensureEntry(request, projectId, entries, name, current.parent);
                const node = storeFolder(current.folders, name, folder.id);
                stack.push({ path, parent: folder.id, folders: node.children });
            } else if (item.isFile()) {
                const count = entries.length;
                const file = await ensureEntry(request, projectId, entries, name, current.parent,
                    { file: join(root, path), mimeType: fileMimeType(name) });
                const files = entries.length === count ? result.existing : result.uploaded;
                files.push({ path, id: file.id });
            } else {
                result.skipped.push(path);
            }
        }
    }
    return result;
}
