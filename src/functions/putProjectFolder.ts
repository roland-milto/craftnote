import type { Request, Project } from '../types.js';
import { save } from '../save.js';

/**
 * Create a folder in the project hierarchy with POST or update it with PUT. For updates, bind the folder's own ID.
 * Original version dated 2024-11-15.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – putProjectFolder](../../README.md#putprojectfolder)
 *
 * @param request - Authenticated request function for the current client.
 * @param id - Existing ID for PUT, or undefined to create with POST.
 * @param folder - Project folder fields including the required name and optional order number.
 *
 * @returns The server response or undefined if the response is empty.
 *
 * @example
 * ```ts
 * const folder = await client.putProjectFolder({ name: 'Renovations' });
 * ```
 */
export async function putProjectFolder(request: Request, id: string | undefined, folder: Project) {
    return save(request, 'FOLDER', folder, id);
}
