import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { filterBundleOperatorNames } from './capabilityOperatorConstants';
import { ConfigurationMode } from './getConfigurationModeDisplay';
import { CapabilityInventoryItem } from './types';

export type OperatorConfigurationPolicy = 'manual' | 'recommended';

export const getOperatorConfigurationPolicy = (
  capability: CapabilityInventoryItem,
  operatorName: VirtualizationFeatureOperators,
  disabledOperators?: Partial<Record<VirtualizationFeatureOperators, boolean>>,
): OperatorConfigurationPolicy => {
  if (!capability.autopilotEnabled) {
    return 'manual';
  }

  return disabledOperators?.[operatorName] ? 'manual' : 'recommended';
};

export const getFeatureConfigurationPolicyRollup = (
  capability: CapabilityInventoryItem,
  disabledOperators?: Partial<Record<VirtualizationFeatureOperators, boolean>>,
): ConfigurationMode => {
  const operators = filterBundleOperatorNames(capability.operators);

  if (operators.length === 0) {
    return capability.autopilotEnabled ? 'recommended' : 'manual';
  }

  const policies = operators.map((operatorName) =>
    getOperatorConfigurationPolicy(capability, operatorName, disabledOperators),
  );
  const manualCount = policies.filter((policy) => policy === 'manual').length;
  const recommendedCount = policies.length - manualCount;

  if (manualCount > 0 && recommendedCount > 0) {
    return 'mixed';
  }

  if (manualCount === policies.length) {
    return 'manual';
  }

  return 'recommended';
};
