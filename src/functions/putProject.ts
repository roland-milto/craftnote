import type { Request, Project } from '../types.js';
import { save } from '../save.js';

/**
 * Create a project with POST on the main client or update the bound project with PUT. Include all required fields when updating.
 * Original version dated 2024-11-15.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – putProject](../../README.md#putproject)
 *
 * @param request - Authenticated request function for the current client.
 * @param id - Existing ID for PUT, or undefined to create with POST.
 * @param project - Project fields including the required name and any billing, delivery, contact or note data.
 *
 * @returns The server response or undefined if the response is empty.
 *
 * @example
 * ```ts
 * const created = await client.putProject({ name: 'Renovation', orderNumber: '42' });
 * ```
 */
export async function putProject(request: Request, id: string | undefined, project: Project) {
    return save(request, 'PROJECT', project, id);
}
