/**
 * Reject empty or whitespace-only strings while preserving meaningful spaces in file and folder names.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – required](../README.md#required)
 *
 * @param value - String to validate.
 *
 * @returns The original string without trimming.
 *
 * @example
 * ```ts
 * const name = required('Site plans');
 * ```
 */
export function required(value: string): string {
    if (typeof value !== 'string' || !value.trim()) throw new TypeError('Expected a non-empty string');
    return value;
}
