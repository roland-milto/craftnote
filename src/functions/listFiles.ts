import type { Request, Entry } from '../types.js';
import { required } from '../required.js';
import { projectPath } from '../projectPath.js';
import { getAll } from './getAll.js';

/**
 * Fetch all pages of project file storage. Craftnote includes folders in the files collection. Validate each entry before use.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – listFiles](../../README.md#listfiles)
 *
 * @param request - Authenticated request function for the current client.
 * @param projectId - Craftnote ID of the bound project or project folder.
 *
 * @returns A flat list of files and folders with IDs, names and types.
 *
 * @example
 * ```ts
 * const entries = await listFiles(request, 'p1');
 * ```
 */
export async function listFiles(request: Request, projectId: string): Promise<Entry[]> {
    const entries = await getAll(request, projectPath(projectId) + '/files', 'files');
    for (const item of entries) {
        const entry = item as Entry;
        required(entry.id);
        required(entry.name);
        required(entry.type);
    }
    return entries as Entry[];
}
