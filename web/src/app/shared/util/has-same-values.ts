/**
 * Whether two drafts of a form hold the same values, field by field. Drafts are flat records of primitives, so a form
 * can tell whether it has unsaved changes by comparing what is on screen with what was saved.
 */
export function hasSameValues<T extends object>(first: T, second: T): boolean {
  const keys = new Set([...Object.keys(first), ...Object.keys(second)]);
  return [...keys].every((key) =>
    Object.is(first[key as keyof T], second[key as keyof T]),
  );
}
