import type { Request } from '../types.js';

/**
 * Look up the company member associated with the current API key.
 * Original version dated 2025-06-06.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – getApiKeyOwner](../../README.md#getapikeyowner)
 *
 * @param request - Authenticated request function for the current client.
 *
 * @returns The member record returned by /api/v1/company/members/me.
 *
 * @example
 * ```ts
 * const owner = await client.getApiKeyOwner();
 * ```
 */
export async function getApiKeyOwner(request: Request) {
    return request('/api/v1/company/members/me');
}
