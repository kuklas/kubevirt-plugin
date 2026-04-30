import { TFunction } from 'react-i18next';

import { SelectTypeaheadOptionProps } from '@kubevirt-utils/components/SelectTypeahead/SelectTypeahead';
import { VmSearchLabelContext } from '@virtualmachines/search/utils/buildVmSearchLabelContext';
import {
  VM_LABEL_SEARCH_SLOT_SYSTEM_VALUE,
  vmLabelSearchSlotGroupPrefixValue,
} from '@virtualmachines/search/utils/vmSearchLabelRows';

export const buildVmSearchLabelKeyOptions = (
  context: VmSearchLabelContext,
  t: TFunction,
): SelectTypeaheadOptionProps[] => {
  const opts: SelectTypeaheadOptionProps[] = [{ label: t('Select key'), value: '' }];
  if (context.hasSystemLabels) {
    opts.push({
      label: t('System labels'),
      value: VM_LABEL_SEARCH_SLOT_SYSTEM_VALUE,
    });
  }
  context.groupIds.forEach((gid) => {
    opts.push({
      label: t('All keys in {{prefix}}', { prefix: gid }),
      value: vmLabelSearchSlotGroupPrefixValue(gid),
    });
  });
  context.labelKeys.forEach((k) => {
    opts.push({ label: k, value: k });
  });
  return opts;
};
