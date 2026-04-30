import { parseVmSearchLabelPair } from './vmSearchLabelParse';

export type LabelFilterRowModel =
  | { groupId: string; id: string; kind: 'groupAny' }
  | { groupId: string; id: string; kind: 'groupSpecific'; pairs: string[] }
  | { id: string; kind: 'exact'; pair: string }
  | { id: string; kind: 'keyPicked'; labelKey: string }
  | { id: string; kind: 'systemAny' }
  | { id: string; kind: 'unset' };

export { parseVmSearchLabelPair } from './vmSearchLabelParse';

/** Key typeahead sentinel: any system label (@vm-search/system). */
export const VM_LABEL_SEARCH_SLOT_SYSTEM_VALUE = '__vm_label_slot_system__';

/** Key typeahead value: any label under this prefix (same as @vm-search/group token). */
export const vmLabelSearchSlotGroupPrefixValue = (groupId: string): string =>
  `__vm_label_group:${groupId}`;

export const parseVmLabelSearchSlotGroupPrefixValue = (v: string): string | undefined => {
  const prefix = '__vm_label_group:';
  return v.startsWith(prefix) ? v.slice(prefix.length) : undefined;
};

export const vmSearchLabelRowTypeaheadKeyValue = (row: LabelFilterRowModel): string => {
  switch (row.kind) {
    case 'unset':
      return '';
    case 'systemAny':
      return VM_LABEL_SEARCH_SLOT_SYSTEM_VALUE;
    case 'groupAny':
      return vmLabelSearchSlotGroupPrefixValue(row.groupId);
    case 'groupSpecific': {
      if (!row.pairs.length) {
        return row.groupId ? vmLabelSearchSlotGroupPrefixValue(row.groupId) : '';
      }
      const keys = row.pairs
        .map((p) => parseVmSearchLabelPair(p)?.key)
        .filter((k): k is string => Boolean(k));
      const first = keys[0];
      if (first && keys.every((k) => k === first)) {
        return first;
      }
      return row.groupId ? vmLabelSearchSlotGroupPrefixValue(row.groupId) : '';
    }
    case 'keyPicked':
      return row.labelKey;
    case 'exact':
      return parseVmSearchLabelPair(row.pair)?.key ?? '';
  }
};

export const vmSearchLabelRowTypeaheadValuePart = (row: LabelFilterRowModel): string => {
  if (row.kind !== 'exact') {
    return '';
  }
  return parseVmSearchLabelPair(row.pair)?.value ?? '';
};

/** Values selected for this row when filtering on a concrete label key (multiselect). */
export const vmSearchLabelRowSelectedValues = (row: LabelFilterRowModel): string[] => {
  if (row.kind === 'exact') {
    const p = parseVmSearchLabelPair(row.pair);
    return p ? [p.value] : [];
  }
  if (row.kind === 'groupSpecific') {
    return row.pairs
      .map((p) => parseVmSearchLabelPair(p))
      .filter((p): p is { key: string; value: string } => Boolean(p))
      .map((p) => p.value);
  }
  return [];
};

export const vmSearchLabelRowActiveKeyForValueField = (row: LabelFilterRowModel): string => {
  if (row.kind === 'keyPicked') {
    return row.labelKey;
  }
  if (row.kind === 'exact') {
    return parseVmSearchLabelPair(row.pair)?.key ?? '';
  }
  if (row.kind === 'groupSpecific' && row.pairs.length) {
    const keys = row.pairs
      .map((p) => parseVmSearchLabelPair(p)?.key)
      .filter((k): k is string => Boolean(k));
    if (keys.length && keys.every((k) => k === keys[0])) {
      return keys[0];
    }
  }
  return '';
};
