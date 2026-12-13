import { SegmentedItem } from '@shared/components/segmented/segmented';

/** Items for `<app-segmented>` from translation keys: `segments(t, 'page.filters', ['all', 'open'])`. */
export function segments(
  t: (key: string) => string,
  prefix: string,
  keys: readonly string[],
): SegmentedItem[] {
  return keys.map((value) => ({ value, label: t(`${prefix}.${value}`) }));
}
