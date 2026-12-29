import type { Craftnote } from '../index.js';
import type { Options } from '../types.js';
import { required } from '../required.js';

/**
 * Create an independent client with the same API key and settings. The original binding stays unchanged.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – forProject](../../README.md#forproject)
 *
 * @param Client - Constructor used to create an independent client.
 * @param apiKey - Server-side Craftnote key sent in the X-CN-API-Key header.
 * @param options - Optional timeout and trusted fetch implementation.
 * @param projectId - ID of the project or project folder to bind.
 *
 * @returns A new client bound to the supplied project ID.
 *
 * @example
 * ```ts
 * const project = client.forProject('p1');
 * ```
 */
export function forProject(Client: typeof Craftnote, apiKey: string, options: Options, projectId: string): Craftnote {
    return new Client(apiKey, required(projectId), options);
}
