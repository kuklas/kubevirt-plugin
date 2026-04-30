import {
  isVmLabelSearchSystemToken,
  parseVmLabelSearchGroupToken,
  VM_LABEL_SEARCH_SYSTEM_TOKEN,
  vmLabelSearchGroupIdForKey,
  vmLabelSearchGroupToken,
} from '@kubevirt-utils/vm-search/vmLabelFilterTokens';

import { parseVmSearchLabelPair } from './vmSearchLabelParse';
import type { LabelFilterRowModel } from './vmSearchLabelRows';

export const createUnsetLabelFilterRow = (id: string): LabelFilterRowModel => ({
  id,
  kind: 'unset',
});

/** Rebuild rows from URL tokens (groups multiple key=value under the same prefix into one row). */
export const labelTokensToRows = (tokens: string[]): LabelFilterRowModel[] => {
  if (!tokens.length) {
    return [];
  }

  const rows: LabelFilterRowModel[] = [];
  let nid = 0;
  const nextId = () => `lf-${nid++}`;
  const kvList: string[] = [];

  tokens.forEach((t) => {
    if (!t) {
      return;
    }
    if (isVmLabelSearchSystemToken(t)) {
      rows.push({ id: nextId(), kind: 'systemAny' });
      return;
    }
    const g = parseVmLabelSearchGroupToken(t);
    if (g !== undefined) {
      rows.push({ groupId: g, id: nextId(), kind: 'groupAny' });
      return;
    }
    if (t.includes('=') && !t.startsWith('@')) {
      kvList.push(t);
    }
  });

  const byGid = new Map<string, string[]>();
  kvList.forEach((tok) => {
    const parsed = parseVmSearchLabelPair(tok);
    if (!parsed) {
      return;
    }
    const gid = vmLabelSearchGroupIdForKey(parsed.key);
    const arr = byGid.get(gid) ?? [];
    arr.push(tok);
    byGid.set(gid, arr);
  });

  [...byGid.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .forEach(([gid, pairs]) => {
      const sorted = [...pairs].sort((a, b) => a.localeCompare(b));
      if (sorted.length >= 2) {
        rows.push({ groupId: gid, id: nextId(), kind: 'groupSpecific', pairs: sorted });
      } else {
        rows.push({ id: nextId(), kind: 'exact', pair: sorted[0] });
      }
    });

  return rows;
};

export const labelRowsToTokens = (rows: LabelFilterRowModel[]): string[] => {
  const out: string[] = [];
  rows.forEach((row) => {
    if (row.kind === 'unset') {
      return;
    }
    if (row.kind === 'systemAny') {
      out.push(VM_LABEL_SEARCH_SYSTEM_TOKEN);
      return;
    }
    if (row.kind === 'groupAny') {
      if (row.groupId.trim()) {
        out.push(vmLabelSearchGroupToken(row.groupId));
      }
      return;
    }
    if (row.kind === 'groupSpecific') {
      if (row.groupId.trim() && row.pairs.length) {
        row.pairs.forEach((p) => {
          if (parseVmSearchLabelPair(p)) {
            out.push(p);
          }
        });
      }
      return;
    }
    if (row.kind === 'keyPicked') {
      return;
    }
    if (row.kind === 'exact' && parseVmSearchLabelPair(row.pair)) {
      out.push(row.pair.trim());
    }
  });
  return [...new Set(out)];
};

export const defaultLabelFilterRows = (): LabelFilterRowModel[] => [
  createUnsetLabelFilterRow('slot-0'),
];

/** Maps stored tokens to one row per filter (empty state → single unset row). */
export const labelTokensToUiRows = (tokens: string[]): LabelFilterRowModel[] => {
  if (!tokens?.length) {
    return defaultLabelFilterRows();
  }
  const raw = labelTokensToRows(tokens);
  if (!raw.length) {
    return defaultLabelFilterRows();
  }
  return raw.map((r, i) => ({ ...r, id: `slot-${i}` }));
};
