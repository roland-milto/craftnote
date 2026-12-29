import type { Request, Entry } from '../types.js';
import { readFile } from 'node:fs/promises';
import { required } from '../required.js';
import { projectPath } from '../projectPath.js';

/**
 * Reuse an entry in the same folder or create it and append it to the shared project snapshot. Images and documents both count as files.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – ensureEntry](../../README.md#ensureentry)
 *
 * @param request - Authenticated request function for the current client.
 * @param projectId - Craftnote ID of the bound project or project folder.
 * @param entries - Mutable project file list used throughout the current operation.
 * @param name - Name of the entry inside its parent folder.
 * @param folderId - Destination folder ID. Omit to use the project root.
 * @param upload - Local path and MIME type for a file. Omit to create a folder.
 *
 * @returns The matching or newly created storage entry.
 *
 * @example
 * ```ts
 * const plans = await ensureEntry(request, 'p1', entries, 'Plans');
 * ```
 */
export async function ensureEntry(request: Request, projectId: string, entries: Entry[], name: string, folderId?: string,
    upload?: { file: string; mimeType: string }): Promise<Entry> {
    const type = upload ? 'DOCUMENT' : 'FOLDER';
    if (folderId !== undefined) required(folderId);
    // Do not add a duplicate. Different parent folders may contain the same name.
    // Craftnote can classify an uploaded document as IMAGE when listing it later.
    const existing = entries.find(entry => (entry.type === type || (upload && entry.type === 'IMAGE')) && entry.name === name
        && (entry.folderId || undefined) === folderId);
    if (existing) return existing;

    const form = new FormData();
    form.set('type', type);
    if (folderId) form.set('folderId', folderId);
    if (upload) {
        const data = await readFile(upload.file);
        // Set the filename explicitly. Otherwise FormData uses "blob".
        form.set('data', new Blob([data], { type: upload.mimeType }), name);
    } else {
        form.set('name', name);
    }
    const response = await request(projectPath(projectId) + '/files', 'POST', form);
    const id = required((response as Entry | null)?.id ?? '');
    const entry = { id, name, type, folderId };
    // Keep newly created IDs available for subsequent subfolders in this operation.
    entries.push(entry);
    return entry;
}
