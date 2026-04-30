import { TFunction } from 'react-i18next';

import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';
import { getLabels } from '@kubevirt-utils/resources/shared';
import { vmLabelSearchAllTokensMatch } from '@kubevirt-utils/vm-search/vmLabelFilterTokens';
import { RowFilter } from '@openshift-console/dynamic-plugin-sdk';
import { VirtualMachineRowFilterType } from '@virtualmachines/utils';

const getLabelTokens = (input: { all?: string[]; selected?: string[] } | undefined): string[] => {
  const fromAll = input?.all;
  if (fromAll?.length) {
    return fromAll;
  }
  const fromSelected = input?.selected;
  return fromSelected?.length ? fromSelected : [];
};

export const getLabelsFilter = (t: TFunction): RowFilter<V1VirtualMachine> => ({
  filter: (input, obj) => {
    const tokens = getLabelTokens(input);
    if (!tokens.length) {
      return true;
    }
    const labels = getLabels(obj, {});
    return vmLabelSearchAllTokensMatch(labels, tokens);
  },
  filterGroupName: t('Labels'),
  isMatch: () => true,
  items: [],
  type: VirtualMachineRowFilterType.Labels,
});
