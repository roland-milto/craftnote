import type { Request } from '../types.js';

/**
 * Read the company's configured project statuses. Use getProject() for one project's current details.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – getProjectStatus](../../README.md#getprojectstatus)
 *
 * @param request - Authenticated request function for the current client.
 *
 * @returns The settings returned by /api/v1/company/settings/projectstatus.
 *
 * @example
 * ```ts
 * const statuses = await client.getProjectStatus();
 * ```
 */
export async function getProjectStatus(request: Request) {
    return request('/api/v1/company/settings/projectstatus');
}
