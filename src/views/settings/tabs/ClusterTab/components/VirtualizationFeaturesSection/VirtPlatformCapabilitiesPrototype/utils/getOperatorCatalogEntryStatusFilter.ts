import {
  VirtFeatureOperatorItem,
  VirtFeatureOperatorItemsMap,
} from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/types';

import { CapabilityOperatorCatalogEntry } from './capabilityOperatorCatalogEntries';
import { getOperatorLifecycleDisplay } from './getOperatorLifecycleDisplay';

export type CapabilityOperatorCatalogStatusFilter =
  | 'all'
  | 'alternative-solution'
  | 'failed'
  | 'healthy'
  | 'installing'
  | 'not-installed'
  | 'up-to-date'
  | 'update-available';

type GetOperatorCatalogEntryStatusFilterParams = {
  entry: CapabilityOperatorCatalogEntry;
  isLiveScenario: boolean;
  operatorItem?: VirtFeatureOperatorItem;
};

export const getOperatorCatalogEntryStatusFilter = ({
  entry,
  isLiveScenario,
  operatorItem,
}: GetOperatorCatalogEntryStatusFilterParams): Exclude<
  CapabilityOperatorCatalogStatusFilter,
  'all'
> => {
  const { operatorRow } = entry;

  if (operatorRow.usingAlternativeSolution) {
    return 'alternative-solution';
  }

  if (operatorRow.status === 'missing') {
    return 'not-installed';
  }

  if (operatorRow.status === 'installing') {
    return 'installing';
  }

  if (operatorRow.status === 'degraded') {
    return 'failed';
  }

  const lifecycleInstallStatus = operatorRow.status;
  const lifecycleDisplay = getOperatorLifecycleDisplay({
    isLiveScenario,
    operatorInstallStatus: lifecycleInstallStatus,
    operatorItem,
    operatorName: operatorRow.operatorName,
  });

  if (lifecycleDisplay.lifecycleStatus === 'update-available') {
    return 'update-available';
  }

  if (lifecycleDisplay.lifecycleStatus === 'up-to-date') {
    return 'up-to-date';
  }

  return 'healthy';
};

export const filterCapabilityOperatorCatalogByStatus = (
  entries: CapabilityOperatorCatalogEntry[],
  statusFilter: CapabilityOperatorCatalogStatusFilter,
  isLiveScenario: boolean,
  operatorItemsMap?: VirtFeatureOperatorItemsMap,
): CapabilityOperatorCatalogEntry[] => {
  if (statusFilter === 'all') {
    return entries;
  }

  return entries.filter((entry) => {
    const operatorItem = operatorItemsMap?.[entry.operatorRow.operatorName]?.[0];

    return (
      getOperatorCatalogEntryStatusFilter({ entry, isLiveScenario, operatorItem }) === statusFilter
    );
  });
};
