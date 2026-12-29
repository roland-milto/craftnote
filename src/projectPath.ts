import { required } from './required.js';

/**
 * Encode a project ID as one URL segment. Reject empty IDs and directory traversal segments.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – projectPath](../README.md#projectpath)
 *
 * @param id - Craftnote project ID to encode.
 *
 * @returns A relative path under /api/v1/projects/.
 *
 * @example
 * ```ts
 * const path = projectPath('a/b'); // /api/v1/projects/a%2Fb
 * ```
 */
export function projectPath(id: string) {
    if (id === '.' || id === '..') throw new TypeError('Invalid project ID');
    return '/api/v1/projects/' + encodeURIComponent(required(id));
}
