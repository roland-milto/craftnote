import type { Request } from '../types.js';

/**
 * Collect pages of 100 records until the first shorter page. Reject malformed pages or a run of 10,000 full pages.
 * Original version dated 2023-10-04.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – getAll](../../README.md#getall)
 *
 * @param request - Authenticated request function for the current client.
 * @param path - Relative API path beginning with /api/v1/.
 * @param key - Response field containing the array. Omit for a top-level array.
 *
 * @returns One array in API order, including the final partial page.
 *
 * @example
 * ```ts
 * const projects = await client.getAll('/api/v1/projects', 'projects');
 * ```
 */
export async function getAll(request: Request, path: string, key?: string) {
    const results: unknown[] = [];
    for (let offset = 0; offset < 1000000; offset += 100) {
        const response = await request(path, 'GET', undefined, offset);
        const page = key === undefined ? response : (response as Record<string, unknown> | null)?.[key];
        if (!Array.isArray(page) || page.length > 100) throw new TypeError('Expected a page of up to 100 items');
        // Collect the page before checking its length so the last datasets are included.
        results.push(...page);
        if (page.length < 100) return results;
    }
    throw new RangeError('Pagination limit exceeded');
}
