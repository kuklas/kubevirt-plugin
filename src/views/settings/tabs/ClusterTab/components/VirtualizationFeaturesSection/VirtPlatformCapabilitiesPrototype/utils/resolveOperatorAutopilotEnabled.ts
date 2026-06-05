import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { CapabilityInventoryItem } from './types';

export const resolveOperatorAutopilotEnabled = (
  capability: CapabilityInventoryItem,
  operatorName: VirtualizationFeatureOperators,
  disabledOperators?: Partial<Record<VirtualizationFeatureOperators, boolean>>,
): boolean => {
  if (!capability.autopilotEnabled) {
    return false;
  }

  return !disabledOperators?.[operatorName];
};
