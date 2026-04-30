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

const buildOtherLabelDisplayRows = (other: [string, string][]): DisplayRow[] => {
  const peerKeys = other.map(([k]) => k);
  const byGroup = new Map<string, [string, string][]>();
  other.forEach(([k, v]) => {
    const gid = displayGroupIdForMetadataLabel(k, peerKeys);
    if (!byGroup.has(gid)) {
      byGroup.set(gid, []);
    }
    byGroup.get(gid).push([k, v]);
  });

  const rows: DisplayRow[] = [];
  [...byGroup.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .forEach(([, pairs]) => {
      pairs.sort(([ka], [kb]) => ka.localeCompare(kb));
      if (pairs.length === 1) {
        rows.push({ entry: pairs[0], type: 'label' });
      } else {
        rows.push({
          entries: pairs,
          groupId: displayGroupIdForMetadataLabel(
            pairs[0][0],
            pairs.map(([pk]) => pk),
          ),
          type: 'label-group',
        });
      }
    });
  return rows;
};

/**
 * User (`other`) labels are grouped by the same rule as VM label search: group id is the full key
 * if there is no `/`, otherwise the substring before the first `/`. Multiple distinct keys that map
 * to the same group id (e.g. `application/foo` and `application/bar`, or `foo` and `foo/bar`) render
 * as one expandable row, similar to the single expandable system-managed block.
 */
export const buildLabelDisplayRows = (
  system: [string, string][],
  other: [string, string][],
  showSystem: boolean,
): DisplayRow[] => {
  const rows: DisplayRow[] = [];
  rows.push(...buildOtherLabelDisplayRows(other));
  if (showSystem && system.length > 0) {
    rows.push({ keys: system, type: 'system' });
  }
  return rows;
};

export const filterLabelDisplayRows = (rows: DisplayRow[], filter: string): DisplayRow[] => {
  const q = filter.trim().toLowerCase();
  if (!q) {
    return rows;
  }
  return rows.filter((row) => {
    if (row.type === 'system') {
      return row.keys.some(([k, v]) => k.toLowerCase().includes(q) || v.toLowerCase().includes(q));
    }
    if (row.type === 'label-group') {
      return row.entries.some(
        ([k, v]) => k.toLowerCase().includes(q) || v.toLowerCase().includes(q),
      );
    }
    const [k, v] = row.entry;
    return k.toLowerCase().includes(q) || v.toLowerCase().includes(q);
  });
};
