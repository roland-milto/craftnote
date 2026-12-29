/**
 * HTTP failure or invalid JSON response. The body may contain confidential data.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – Errors and timeouts](../README.md#errors-and-timeouts)
 *
 * @example
 * ```ts
 * try {
 *     await client.getApiKeyOwner();
 * } catch (error) {
 *     if (error instanceof CraftnoteError) console.error(error.status);
 *     throw error;
 * }
 * ```
 */
export class CraftnoteError extends Error {
    /**
     * Capture the status and response body for the caller.
     *
     * @author Roland Milto
     * @version 0.1.0
     * @see [README.md – Errors and timeouts](../README.md#errors-and-timeouts)
     *
     * @param message - Summary of the failed request.
     * @param status - HTTP status returned by Craftnote.
     * @param body - Parsed error data or raw response text. May contain confidential information.
     *
     * @example
     * ```ts
     * const error = new CraftnoteError('Craftnote HTTP 403', 403, undefined);
     * ```
     */
    constructor(message: string, public readonly status: number, public readonly body: unknown) {
        super(message);
        this.name = 'CraftnoteError';
    }
}
