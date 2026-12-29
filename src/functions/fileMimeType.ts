import { extname } from 'node:path';

const types = new Map(Object.entries({
    '.pdf': 'application/pdf', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
    '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif',
    '.heic': 'image/heic', '.svg': 'image/svg+xml', '.tif': 'image/tiff', '.tiff': 'image/tiff',
    '.txt': 'text/plain', '.csv': 'text/csv', '.json': 'application/json',
    '.zip': 'application/zip', '.mp4': 'video/mp4', '.mov': 'video/quicktime',
    '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
}));

/**
 * Look up a file's MIME type by its case-insensitive extension without reading its contents.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – fileMimeType](../../README.md#filemimetype)
 *
 * @param name - Filename including its extension, if present.
 *
 * @returns The matching MIME type or application/octet-stream for unknown extensions.
 *
 * @example
 * ```ts
 * const type = fileMimeType('photo.JPG'); // image/jpeg
 * ```
 */
export function fileMimeType(name: string) {
    return types.get(extname(name).toLowerCase()) ?? 'application/octet-stream';
}
