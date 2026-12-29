import type { Request, Entry } from '../types.js';
import { basename } from 'node:path';
import { required } from '../required.js';
import { listFiles } from './listFiles.js';
import { ensureEntry } from './ensureEntry.js';

/**
 * Upload a local file using its base name. A matching document or image in the destination is reused without comparing contents.
 * Original version dated 2024-11-15.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – uploadFile](../../README.md#uploadfile)
 *
 * @param request - Authenticated request function for the current client.
 * @param projectId - Craftnote ID of the bound project or project folder.
 * @param file - Local path to a readable file.
 * @param folderId - Destination folder ID. Omit to use the project root.
 * @param mimeType - Content type of the uploaded file. Defaults to application/pdf.
 *
 * @returns The existing or uploaded file entry, including its ID.
 *
 * @example
 * ```ts
 * const photo = await project.uploadFile('./site.jpg', 'folder-1', 'image/jpeg');
 * ```
 */
export async function uploadFile(request: Request, projectId: string, file: string, folderId?: string, mimeType = 'application/pdf') {
    const name = basename(required(file));
    const entries = await listFiles(request, projectId);
    return ensureEntry(request, projectId, entries, required(name), folderId, { file, mimeType });
}
