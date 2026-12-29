import type { FolderTree, FolderResult } from '../types.js';
import { required } from '../required.js';

/** A parent step receives its folder ID before any of its children are processed. */
interface Step {
    name: string;
    parent?: Step;
    folder?: FolderResult[string];
}

/**
 * Validate the entire input before sending requests. Reject cycles and arrays, ignore null file placeholders and visit parents first.
 *
 * @author Roland Milto
 * @version 0.1.0
 * @see [README.md – planFolders](../../README.md#planfolders)
 *
 * @param structure - Nested JSON object keyed by name. Use {} for an empty folder and null for a file placeholder.
 *
 * @returns Ordered creation steps that reference their parent steps.
 *
 * @example
 * ```ts
 * const steps = planFolders({ Plans: { Drafts: {}, 'plan.pdf': null } });
 * ```
 */
export function planFolders(structure: FolderTree): Step[] {
    const plan: Step[] = [];
    const stack: { tree: FolderTree; step?: Step; exit?: boolean }[] = [{ tree: structure }];
    const ancestors = new Set<FolderTree>();
    while (stack.length) {
        const { tree, step, exit } = stack.pop()!;
        if (exit) {
            ancestors.delete(tree);
            continue;
        }
        if (!tree || typeof tree !== 'object' || Array.isArray(tree) ||
            ![Object.prototype, null].includes(Object.getPrototypeOf(tree))) {
            throw new TypeError('Expected a JSON object for folder ' + (step?.name ?? 'root'));
        }
        if (ancestors.has(tree)) throw new TypeError('Circular folder structure');
        ancestors.add(tree);
        stack.push({ tree, exit: true });
        if (step) plan.push(step);
        // Push children in reverse order so popping the stack preserves the original folder order.
        for (const [name, child] of Object.entries(tree).reverse()) {
            // File placeholders belong to the caller's upload plan, regardless of the file extension.
            if (child === null) continue;
            stack.push({ tree: child, step: { name: required(name), parent: step } });
        }
    }
    return plan;
}
