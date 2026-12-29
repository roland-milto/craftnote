import type { Request } from '../types.js';
import { required } from '../required.js';
import { projectPath } from '../projectPath.js';

/**
 * Add one company member to the bound project or project folder.
 * Original version dated 2024-11-15.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – addEmployeeToProject](../../README.md#addemployeetoproject)
 *
 * @param request - Authenticated request function for the current client.
 * @param projectId - Craftnote ID of the bound project or project folder.
 * @param userId - Craftnote user ID of the member to add.
 *
 * @returns The server response or undefined if the response is empty.
 *
 * @example
 * ```ts
 * await project.addEmployeeToProject('user-42');
 * ```
 */
export async function addEmployeeToProject(request: Request, projectId: string, userId: string) {
    return request(projectPath(projectId) + '/members', 'POST', { userId: required(userId) });
}
