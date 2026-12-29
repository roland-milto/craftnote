# craftnote

**Author** Roland Milto · **Version** 0.1.0

An unofficial TypeScript client for the Craftnote v1 API. This ESM package runs on Node.js 22 or later, includes TypeScript declarations and has no runtime dependencies.
For official API documentation visit their [GitHub Repository](https://github.com/craftnote/api-doc).

## Installation

Use `npm install craftnote`.

## Getting started

Keep your API key on the server. Your application supplies the key to the constructor. The client does not read environment variables or write logs.

```js
import { Craftnote, CraftnoteError } from 'craftnote';

const key = process.env.CRAFTNOTE_API_KEY;
if (!key) throw new Error('Missing CRAFTNOTE_API_KEY');
const client = new Craftnote(key, { timeoutMs: 30_000 });

try {
    const owner = await client.getApiKeyOwner();
    console.log(owner);
} catch (error) {
    if (error instanceof CraftnoteError) console.error(error.status);
    else throw error;
}
```

## Main client and project client

Use the main client for company settings and project creation. For an existing project, call `client.forProject(projectId)` to create an independent client with the same API key and settings. The original client stays unchanged. You can also use `new Craftnote(key, projectId, options)` directly.

| Method | Main client | Project client |
| --- | --- | --- |
| `getApiKeyOwner()` | Yes | Yes |
| `getProjectStatus()` | Yes | Yes |
| `get(path, offset?)` | Yes | Yes |
| `getAll(path, key?)` | Yes | Yes |
| `forProject(projectId)` | New client | New client |
| `putProject(data)` | Create | Update |
| `putProjectFolder(data)` | Create | Update |
| `getProject()` | No | Yes |
| `getProjectLink()` | No | Yes |
| `addEmployeeToProject(userId)` | No | Yes |
| `createFolder(name, folderId?)` | No | Yes |
| `createFolderStructure(structure)` | No | Yes |
| `uploadFile(file, folderId?, mimeType?)` | No | Yes |
| `uploadDirectory(directory, folderId?)` | No | Yes |

Project-only methods reject with a `TypeError` before sending a request if the client has no project ID. The binding does not restrict API key permissions. Both `get` and `getAll` use the supplied path directly.

```js
const status = await client.getProjectStatus();
const created = await client.putProject({ name: 'Office renovation', orderNumber: '2026-42' });

// Use an existing Craftnote project ID and member ID.
const project = client.forProject(projectId);
const details = await project.getProject();
const { webLink, appDeepLink } = await project.getProjectLink();
await project.addEmployeeToProject(userId);
```

Both `putProject` and `putProjectFolder` require a name. The main client sends POST to create a record. A bound client sends PUT to update the bound ID. Supply all required fields when updating. For a project folder, bind its own ID. Use `createFolder` for folders inside a project's file storage.

## Method reference

### Clients and queries

#### Constructor

`new Craftnote(apiKey, options?)` creates a main client. Use **`new Craftnote(apiKey, projectId, options?)`** to bind an existing project. Options include `timeoutMs` (default 30,000) and a trusted `fetch` implementation for testing.

#### forProject

`forProject(projectId)` returns a new client synchronously. Each client retains its own project ID, so you can work on several projects concurrently.

#### getApiKeyOwner

`getApiKeyOwner()` retrieves the company member associated with the API key from `/api/v1/company/members/me`.

#### getProjectStatus

`getProjectStatus()` returns the company's configured project statuses from `/api/v1/company/settings/projectstatus`. Use `getProject()` for an individual project's details.

#### get

`get(path, offset?)` fetches one JSON response. Supply a path starting with `/api/v1/` and an optional nonnegative integer offset. Existing query parameters are preserved.

#### getAll

`getAll(path, key?)` returns a single array of results. It starts at offset zero and requests pages of 100 until a shorter page arrives. Omit the key for a top-level array. For an object containing a `files` array, use `client.getAll('/api/v1/projects/' + encodeURIComponent(projectId) + '/files', 'files')`. After 10,000 full pages the method throws a range error.

### Projects and members

#### getProject

`getProject()` returns the bound project's details from `/api/v1/projects/{projectId}`.

#### getProjectLink

`getProjectLink()` calls `GET /api/v1/projects/{projectId}/deeplink` and returns a `Promise<ProjectLink>`. Use `webLink` to open the project in a browser and `appDeepLink` to open it in the Craftnote app. Both fields must be nonempty strings or the method rejects with a `TypeError`.

#### putProject

`putProject(data)` creates or updates a project and returns the API response. Pass a `Project` object with a required `name` and optional fields such as `orderNumber`, `parentProject`, `noteContent` and `contacts`. The client sets `projectType` to `PROJECT`.

#### putProjectFolder

`putProjectFolder(data)` creates or updates a folder in the project hierarchy and returns the API response. It accepts the same fields as `putProject` and sets `projectType` to `FOLDER`. For example, `client.putProjectFolder({ name: 'Renovations' })` creates a project folder.

#### addEmployeeToProject

`addEmployeeToProject(userId)` adds one Craftnote user to the bound project or project folder and returns the API response. Supply the user's Craftnote ID.

### Project file storage

#### createFolder

`createFolder(name, folderId?)` creates or reuses a folder under the given parent. Returns an `Entry` containing the folder's `id`, `name`, `type` and optional `folderId`.

#### createFolderStructure

`createFolderStructure(structure)` creates or reuses nested folders from a JSON object and returns a `FolderResult` tree of IDs. File placeholders are ignored. See the [JSON example](#folder-trees-and-file-placeholders).

#### uploadFile

`uploadFile(file, folderId?, mimeType?)` uploads a local file using its base name and returns the new or existing `Entry`. The default MIME type is `application/pdf`. For example, use `project.uploadFile('./photo.jpg', folderId, 'image/jpeg')` for a JPEG.

#### uploadDirectory

`uploadDirectory(directory, folderId?)` copies the contents of a local directory recursively and returns a `DirectoryResult`. See the [directory example](#uploading-a-local-directory).

## Uploading a local directory

Pass a local directory path and an optional destination folder ID. The contents go directly into the destination, which defaults to the project root. To include the source directory's own name, create the destination folder first.

```js
const destination = await project.createFolder('Site records');
const result = await project.uploadDirectory('./Site records', destination.id);

console.log(result.folders);  // Nested folder IDs, including empty folders
console.log(result.uploaded); // Newly uploaded files as { path, id }
console.log(result.existing); // Reused documents as { path, id }
console.log(result.skipped);  // Links and other unsupported filesystem entries
```

For example, `./Site records/Plans/level-1.pdf` lands in `Site records/Plans/level-1.pdf` and the parent folder ID is `result.folders.Plans.id`. Reported paths are relative to the source directory and use the local operating system's path separator.

**Review the source directory before uploading.** The import includes hidden files and empty folders. It skips symbolic links and special files. Use a regular directory as the source. Files are read one at a time and sent as documents. Common extensions determine the MIME type, with `application/octet-stream` as the fallback.

Existing documents with the same name and parent are reported in `existing` without comparing or replacing their contents. Remote entries absent from the source remain untouched. If an operation fails, the import stops and earlier changes remain. Running the import again reuses matching entries.

## Folder trees and file placeholders

Pass a nested JSON object to `createFolderStructure`. Each key is a name. Its value determines how the client handles it.

| Value | Meaning |
| --- | --- |
| `{}` | Create or reuse an empty folder. |
| Nested object | Create or reuse the folder and process its contents. |
| `null` | Ignore this file placeholder at any depth. |

The client leaves the input unchanged. It never reads, creates or uploads placeholder files. A folder containing only placeholders still receives an ID. If the root contains only placeholders, the method returns `{}` without sending a request.

```js
const structure = {
    "Plans": {
        "Drafts": {},
        "Approved": {
            "floor-plan.pdf": null,
            "wiring.pdf": null
        }
    },
    "Photos": {},
    "README": null
};

const folders = await project.createFolderStructure(structure);
```

The result contains only folders. Each entry includes the new or existing Craftnote ID and a map of child folders. The following example uses sample IDs.

```json
{
    "Plans": {
        "id": "p1",
        "children": {
            "Drafts": { "id": "d1", "children": {} },
            "Approved": { "id": "a1", "children": {} }
        }
    },
    "Photos": { "id": "f2", "children": {} }
}
```

Once you have the folder ID, upload the actual files separately. This example assumes the PDFs are available in a local `approved` directory.

```js
const folderId = folders.Plans.children.Approved.id;
for (const [name, value] of Object.entries(structure.Plans.Approved)) {
    if (value === null) await project.uploadFile('./approved/' + name, folderId);
}
```

Omit the parent folder ID to create a folder or upload a file at the project root. Uploads read the entire file into memory and default to `application/pdf`.

Duplicate detection expects a flat `files` list with `id`, `name`, `type` and optional `folderId`. Both `DOCUMENT` and `IMAGE` count as existing files when the name and parent match, even if file contents have changed. Folders match only other folders. Concurrent writes may create duplicates. If a request fails, folders already created remain in Craftnote.

## Company rate limits

Craftnote allows **3 calls per second on average per company**, with short bursts of up to 30 calls. All API keys belonging to a company share this allowance.

All clients using the same loaded copy of this module share one queue, even across different API keys or companies. Request starts are spaced at least 334 ms apart, including pagination, uploads and retries. The client deliberately leaves the burst allowance unused. Separate processes, workers, module copies and external integrations need their own coordination to stay within the company limit.

On HTTP `429 Too Many Requests` with a numeric `Retry-After` header, the queue pauses for the specified number of seconds. The client requeues the same request, including its body, and repeats this process for each valid 429 response. There is no retry count limit. A missing or invalid delay raises a `CraftnoteError`. Other failures are passed to the caller without automatic retries.

## Errors and timeouts

API calls return promises. Check responses typed as `unknown` before accessing their fields. Empty success responses return `undefined`. HTTP errors and invalid JSON raise a `CraftnoteError` with `status` and `body`. The body may contain sensitive data.

Network, timeout and file system errors propagate to the caller. Each HTTP attempt gets its own timeout. Time spent waiting in the queue or respecting `Retry-After` does not count towards that timeout.

## Development

Run `npm ci` to install development dependencies. Run `npm test` to compile TypeScript and test against simulated responses. Run `npm pack` to build the installable archive.

### Internal helpers

These functions support the public methods and are not exported by the package. The examples in their source comments assume the surrounding module has supplied the necessary dependencies.

#### bindProject

Bind the request function and project ID once. Reject calls without a project ID before reading files or sending requests.

#### projectPath

Encode a project ID as one URL segment. Reject empty IDs and directory traversal segments.

#### createRequest

Create a client-specific transport. It restricts requests to Craftnote, attaches the API key, and parses JSON responses.

#### required

Reject empty or whitespace-only strings while preserving meaningful spaces in file and folder names.

#### save

Select POST for creation or PUT for updates and enforce the project type chosen by the calling method.

#### sendRequest

Space request starts across clients. On HTTP 429 with a numeric Retry-After, pause the queue and retry with a fresh timeout.

#### ensureEntry

Reuse an entry in the same folder or create it and append it to the shared project snapshot. Images and documents both count as files.

#### fileMimeType

Look up a file's MIME type by its case-insensitive extension without reading its contents.

#### listFiles

Fetch all pages of project file storage. Craftnote includes folders in the files collection. Validate each entry before use.

#### planFolders

Validate the entire input before sending requests. Reject cycles and arrays, ignore null file placeholders and visit parents first.

#### storeFolder

Record a folder ID under its name, including names such as __proto__ that require an explicit own property.

### Project files

- `src/index.ts` defines the public class and exports. `src/types.ts` describes client settings, API inputs and file results.
- `package.json` declares exports and scripts. `package-lock.json` pins development dependencies for reproducible installs.
- `tsconfig.json` controls strict TypeScript compilation and declaration generation in `dist/`.
- `.gitignore` excludes dependencies, local settings, environment files and build artifacts.
- `CODEX-HANDOFF.md` records integration notes for development sessions.

### Test suites

Run a single suite after `npm run build` with `node --test test/client.test.js`, replacing the filename as needed.

- `client.test.js` covers authentication, pagination, project binding, writes and folder trees.
- `directory.test.js` checks local file traversal, parent IDs, image reuse and uploaded bytes.
- `limits.test.js` checks shared request pacing and replay after HTTP 429.
- `projectLink.test.js` checks the project deep link endpoint and invalid responses.
