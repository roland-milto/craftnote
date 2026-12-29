import type { Request, Entry } from '../types.js';
import { required } from '../required.js';
import { listFiles } from './listFiles.js';
import { ensureEntry } from './ensureEntry.js';

/**
 * Create a folder in project file storage. Reuse an existing folder with the same name and parent.
 * Original version dated 2024-11-15.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – createFolder](../../README.md#createfolder)
 *
 * @param request - Authenticated request function for the current client.
 * @param projectId - Craftnote ID of the bound project or project folder.
 * @param name - Name of the entry inside its parent folder.
 * @param folderId - Destination folder ID. Omit to use the project root.
 *
 * @returns The existing or new folder entry, including its Craftnote ID.
 *
 * @example
 * ```ts
 * const plans = await project.createFolder('Plans');
 * const drafts = await project.createFolder('Drafts', plans.id);
 * ```
 */
export async function createFolder(request: Request, projectId: string, name: string, folderId?: string) {
    required(name);
    return ensureEntry(request, projectId, await listFiles(request, projectId), name, folderId);
}
