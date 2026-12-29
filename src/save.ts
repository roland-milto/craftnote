import { projectPath } from './projectPath.js';
import { required } from './required.js';
import type { Project, Request } from './types.js';

/**
 * Select POST for creation or PUT for updates and enforce the project type chosen by the calling method.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – save](../README.md#save)
 *
 * @param request - Authenticated request function for the current client.
 * @param projectType - PROJECT for a project or FOLDER for a project folder.
 * @param project - Project fields including the required name and any billing, delivery, contact or note data.
 * @param id - Existing ID for PUT, or undefined to create with POST.
 *
 * @returns The parsed server response or undefined for an empty response.
 *
 * @example
 * ```ts
 * const result = await save(request, 'PROJECT', { name: 'Renovation' });
 * ```
 */
export async function save(request: Request, projectType: 'PROJECT' | 'FOLDER', project: Project, id?: string) {
    required(project.name);
    const data = { ...project, projectType };
    return id === undefined
        ? request('/api/v1/projects', 'POST', data)
        : request(projectPath(id), 'PUT', data);
}
