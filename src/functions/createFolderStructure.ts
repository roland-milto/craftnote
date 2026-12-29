import type { Request, FolderResult, FolderTree } from '../types.js';
import { planFolders } from './planFolders.js';
import { listFiles } from './listFiles.js';
import { ensureEntry } from './ensureEntry.js';
import { storeFolder } from './storeFolder.js';

/**
 * Validate a folder tree before sending requests, then create or reuse folders in parent-first order. File placeholders stay in the caller's input.
 * Original version dated 2024-11-15.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – createFolderStructure](../../README.md#createfolderstructure)
 *
 * @param request - Authenticated request function for the current client.
 * @param projectId - Craftnote ID of the bound project or project folder.
 * @param structure - Nested JSON object keyed by name. Use {} for an empty folder and null for a file placeholder.
 *
 * @returns A tree of folder names, each mapped to an ID and its children.
 *
 * @example
 * ```ts
 * const folders = await project.createFolderStructure({ Plans: { 'plan.pdf': null } });
 * const folderId = folders.Plans.id;
 * ```
 */
export async function createFolderStructure(request: Request, projectId: string, structure: FolderTree): Promise<FolderResult> {
    const result: FolderResult = {};
    const plan = planFolders(structure);
    if (!plan.length) return result;

    const entries = await listFiles(request, projectId);
    for (const step of plan) {
        const parent = step.parent?.folder;
        const entry = await ensureEntry(request, projectId, entries, step.name, parent?.id);
        step.folder = storeFolder(parent?.children ?? result, step.name, entry.id);
    }
    return result;
}
