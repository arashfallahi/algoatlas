export interface Frame {
  readonly values: readonly number[];
  readonly pair: number | null;
  readonly sortedFrom: number;
  readonly message: string;
}

/** Record comparisons before swaps so playback can move in both directions. */
export function bubbleTrace(input: readonly number[]): Frame[] {
  const values = [...input];
  const frames: Frame[] = [];
  for (let end = values.length - 1; end > 0; end--) {
    let swapped = false;
    for (let i = 0; i < end; i++) {
      const left = values[i],
        right = values[i + 1];
      const swap = left > right;
      frames.push({
        values: [...values],
        pair: i,
        sortedFrom: end + 1,
        message: swap
          ? `Swap ${left} and ${right}. The larger value moves right.`
          : `Keep ${left} and ${right}. They’re already in order.`,
      });
      if (swap) {
        [values[i], values[i + 1]] = [right, left];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  frames.push({
    values,
    pair: null,
    sortedFrom: 0,
    message: 'Sorted! Every value is now in its final position.',
  });
  return frames;
}
