/**
 * Links to the same project in a browser and in the Craftnote app.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – getProjectLink](../README.md#getprojectlink)
 *
 * @example
 * ```ts
 * const links: ProjectLink = await project.getProjectLink();
 * ```
 */
export interface ProjectLink {
    webLink: string;
    appDeepLink: string;
}

/**
 * Per-client settings for the request timeout and optional fetch implementation.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – Constructor](../README.md#constructor)
 *
 * @example
 * ```ts
 * const options: Options = { timeoutMs: 15000 };
 * ```
 */
export interface Options {
    timeoutMs?: number;
    fetch?: typeof fetch;
}

/**
 * Internal transport bound to one client instance.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – createRequest](../README.md#createrequest)
 *
 * @example
 * ```ts
 * const request: Request = createRequest(apiKey);
 * ```
 */
export type Request = (path: string, method?: 'GET' | 'POST' | 'PUT',
    body?: FormData | Record<string, unknown>, offset?: number) => Promise<unknown>;

/**
 * Craftnote project fields. Resolve title placeholders and map application-specific contacts before saving.
 * Original version dated 2024-11-15.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – putProject](../README.md#putproject)
 *
 * @example
 * ```ts
 * const data: Project = { name: 'Renovation', orderNumber: '42' };
 * ```
 */
export interface Project {
    name: string;
    orderNumber?: string;
    parentProject?: string;
    noteContent?: string;
    contacts?: { name: string; emails?: string[]; phones?: string[] }[];
    [field: string]: unknown;
}

/**
 * Each folder name maps to its children. Use {} for an empty folder and null for a file placeholder.
 * Original version dated 2024-11-15.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – createFolderStructure](../README.md#createfolderstructure)
 *
 * @example
 * ```ts
 * const tree: FolderTree = { Plans: { 'draft.pdf': null } };
 * ```
 */
export interface FolderTree {
    readonly [name: string]: FolderTree | null;
}

/**
 * IDs are scoped to their parents so repeated names in different branches remain distinct.
 * Original version dated 2024-11-15.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – createFolderStructure](../README.md#createfolderstructure)
 *
 * @example
 * ```ts
 * const result: FolderResult = await project.createFolderStructure({ Plans: {} });
 * ```
 */
export interface FolderResult {
    [name: string]: { id: string; children: FolderResult };
}

/**
 * Paths are relative to the source directory. File results include their Craftnote IDs.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – uploadDirectory](../README.md#uploaddirectory)
 *
 * @example
 * ```ts
 * const result: DirectoryResult = await project.uploadDirectory('./plans');
 * ```
 */
export interface DirectoryResult {
    folders: FolderResult;
    uploaded: { path: string; id: string }[];
    existing: { path: string; id: string }[];
    skipped: string[];
}

/**
 * Metadata shared by documents and folders in the project file storage.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – Project file storage](../README.md#project-file-storage)
 *
 * @example
 * ```ts
 * const entry: Entry = await project.createFolder('Plans');
 * ```
 */
export interface Entry {
    id: string;
    name: string;
    type: string;
    folderId?: string | null;
}
