/** Cards on the first screen of a phone (two rows of two), whose photos load first instead of lazily. */
export const priorityCardCount = 4;

/** Whether the card at this position is on the first screen and its photo should load first. */
export function isPriorityCard(index: number): boolean {
  return index < priorityCardCount;
}
