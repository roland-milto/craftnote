import type { Request } from './types.js';

/**
 * Bind the request function and project ID once. Reject calls without a project ID before reading files or sending requests.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – bindProject](../README.md#bindproject)
 *
 * @param request - Authenticated request function for the current client.
 * @param projectId - Project ID or undefined for a main client.
 * @param operation - Project operation that takes a request function and project ID first.
 *
 * @returns An asynchronous function accepting only the operation's remaining arguments.
 *
 * @example
 * ```ts
 * const read = bindProject(request, 'p1', getProject);
 * const details = await read();
 * ```
 */
export function bindProject<Args extends unknown[], Result>(
    request: Request, projectId: string | undefined,
    operation: (request: Request, projectId: string, ...args: Args) => Promise<Result>
) {
    return async (...args: Args): Promise<Result> => {
        if (projectId === undefined) throw new TypeError('Project ID required. Use forProject(projectId).');
        return operation(request, projectId, ...args);
    };
}
