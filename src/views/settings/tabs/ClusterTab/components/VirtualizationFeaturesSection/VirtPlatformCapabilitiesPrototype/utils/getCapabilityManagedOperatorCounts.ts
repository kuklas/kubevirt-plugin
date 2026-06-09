import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { CapabilityOperatorRow } from './getCapabilityOperatorOverview';
import { resolveOperatorAutopilotEnabled } from './resolveOperatorAutopilotEnabled';
import { CapabilityInventoryItem } from './types';

export type CapabilityManagedOperatorCounts = {
  managedCount: number;
  totalCount: number;
};

export const getCapabilityManagedOperatorCounts = (
  capability: CapabilityInventoryItem,
  operatorRows: CapabilityOperatorRow[],
  disabledOperators?: Partial<Record<VirtualizationFeatureOperators, boolean>>,
): CapabilityManagedOperatorCounts => {
  const eligibleOperators = operatorRows.filter((row) => row.status === 'healthy');
  const totalCount = eligibleOperators.length;

  const managedCount = eligibleOperators.filter((row) =>
    resolveOperatorAutopilotEnabled(capability, row.operatorName, disabledOperators),
  ).length;

  return { managedCount, totalCount };
};
