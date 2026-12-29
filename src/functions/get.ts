import type { Request } from '../types.js';

/**
 * Fetch a single API response. Supplying an offset replaces any offset in the query and preserves other filters.
 * Original version dated 2025-06-05.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – get](../../README.md#get)
 *
 * @param request - Authenticated request function for the current client.
 * @param path - Relative API path beginning with /api/v1/.
 * @param offset - Optional nonnegative record offset for pagination.
 *
 * @returns Parsed JSON or undefined for an empty response.
 *
 * @example
 * ```ts
 * const page = await client.get('/api/v1/projects', 100);
 * ```
 */
export async function get(request: Request, path: string, offset?: number) {
    return request(path, 'GET', undefined, offset);
}
