import type { FolderResult } from '../types.js';

/**
 * Record a folder ID under its name, including names such as __proto__ that require an explicit own property.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – storeFolder](../../README.md#storefolder)
 *
 * @param target - Children map of the parent folder, or the root result map.
 * @param name - Name of the entry inside its parent folder.
 * @param id - Craftnote folder ID returned by the API.
 *
 * @returns The inserted node with an initially empty children map.
 *
 * @example
 * ```ts
 * const tree: FolderResult = {};
 * const plans = storeFolder(tree, 'Plans', 'f1');
 * ```
 */
export function storeFolder(target: FolderResult, name: string, id: string) {
    const folder: FolderResult[string] = { id, children: {} };
    // Treat every name, including "__proto__", as an ordinary JSON property.
    Object.defineProperty(target, name, {
        value: folder, enumerable: true, writable: true, configurable: true
    });
    return folder;
}
