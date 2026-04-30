import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';
import { labelParser } from '@kubevirt-utils/components/ListPageFilter/utils';
import { getLabels } from '@kubevirt-utils/resources/shared';
import {
  isVmLabelSearchSystemLabelKey,
  vmLabelSearchGroupIdForKey,
} from '@kubevirt-utils/vm-search/vmLabelFilterTokens';

import { parseVmSearchLabelPair } from './vmSearchLabelParse';

export type VmSearchLabelContext = {
  groupIds: string[];
  hasSystemLabels: boolean;
  labelKeys: string[];
  valuesByKey: Map<string, string[]>;
};

export const buildVmSearchLabelContext = (vms: V1VirtualMachine[]): VmSearchLabelContext => {
  const flat = Array.from(labelParser(vms));
  const valuesByKey = new Map<string, string[]>();
  const keySet = new Set<string>();
  const groupIdSet = new Set<string>();
  let hasSystemLabels = false;

  flat.forEach((tok) => {
    const parsed = parseVmSearchLabelPair(tok);
    if (!parsed) {
      return;
    }
    const { key, value } = parsed;
    if (isVmLabelSearchSystemLabelKey(key)) {
      hasSystemLabels = true;
      return;
    }
    keySet.add(key);
    groupIdSet.add(vmLabelSearchGroupIdForKey(key));
    const vals = valuesByKey.get(key) ?? [];
    if (!vals.includes(value)) {
      vals.push(value);
    }
    valuesByKey.set(key, vals);
  });

  if (!hasSystemLabels) {
    hasSystemLabels = vms.some((vm) =>
      Object.keys(getLabels(vm, {})).some((k) => isVmLabelSearchSystemLabelKey(k)),
    );
  }

  const groupIds = [...groupIdSet].sort((a, b) => a.localeCompare(b));
  const labelKeys = [...keySet].sort((a, b) => a.localeCompare(b));
  valuesByKey.forEach((vals, k) => {
    valuesByKey.set(
      k,
      [...vals].sort((a, b) => a.localeCompare(b)),
    );
  });

  return { groupIds, hasSystemLabels, labelKeys, valuesByKey };
};
