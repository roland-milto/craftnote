import type { Request } from '../types.js';
import { projectPath } from '../projectPath.js';

/**
 * Retrieve the details of the project bound to this client.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – getProject](../../README.md#getproject)
 *
 * @param request - Authenticated request function for the current client.
 * @param projectId - Craftnote ID of the bound project or project folder.
 *
 * @returns The project's JSON response.
 *
 * @example
 * ```ts
 * const details = await project.getProject();
 * ```
 */
export async function getProject(request: Request, projectId: string) {
    return request(projectPath(projectId));
}
