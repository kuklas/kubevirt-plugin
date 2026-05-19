import {
  vmLabelSearchFormatGroupTitle as formatLabelGroupTitle,
  vmLabelSearchGroupIdForKey as groupIdForLabelKey,
} from '@kubevirt-utils/vm-search/vmLabelFilterTokens';

import { DisplayRow } from './displayRowTypes';

export { formatLabelGroupTitle, groupIdForLabelKey };

/**
 * Group id for the metadata labels table: merges a bare key with suffixed keys whose prefix matches
 * the bare key case-insensitively (multi-value label encoding uses a lowercase DNS prefix).
 */
export const displayGroupIdForMetadataLabel = (key: string, peerKeys: string[]): string => {
  const slash = key.indexOf('/');
  if (slash !== -1) {
    return key.slice(0, slash).toLowerCase();
  }
  const lower = key.toLowerCase();
  if (
    peerKeys.some(
      (ak) =>
        ak !== key && ak.includes('/') && ak.slice(0, ak.indexOf('/')).toLowerCase() === lower,
    )
  ) {
    return lower;
  }
  return key;
};

const buildOtherLabelDisplayRows = (other: [string, string][]): DisplayRow[] =>
  [...other]
    .sort(([ka], [kb]) => ka.localeCompare(kb))
    .map((entry) => ({ entry, type: 'label' as const }));

/**
 * User (`other`) labels and optional system labels are shown as flat table rows (no expand/collapse).
 */
export const buildLabelDisplayRows = (
  system: [string, string][],
  other: [string, string][],
  showSystem: boolean,
): DisplayRow[] => {
  const rows: DisplayRow[] = buildOtherLabelDisplayRows(other);
  if (showSystem) {
    system
      .sort(([ka], [kb]) => ka.localeCompare(kb))
      .forEach((entry) => {
        rows.push({ entry, type: 'system-label' });
      });
  }
  return rows;
};

export const filterLabelDisplayRows = (rows: DisplayRow[], filter: string): DisplayRow[] => {
  const q = filter.trim().toLowerCase();
  if (!q) {
    return rows;
  }
  return rows.filter((row) => {
    const [k, v] = row.entry;
    return k.toLowerCase().includes(q) || v.toLowerCase().includes(q);
  });
};
