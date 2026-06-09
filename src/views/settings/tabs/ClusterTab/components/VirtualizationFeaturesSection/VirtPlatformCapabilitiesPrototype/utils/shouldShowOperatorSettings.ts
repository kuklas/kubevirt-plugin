import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { hasOperatorSettings } from './operatorSettingsRegistry';
import { CapabilityInstallStatus, CapabilityInventoryItem } from './types';

export const shouldShowOperatorSettings = (
  operatorName: VirtualizationFeatureOperators,
  operatorStatus: CapabilityInstallStatus,
  capability: CapabilityInventoryItem,
  operatorAutopilotEnabled: boolean,
): boolean => {
  if (!hasOperatorSettings(operatorName)) {
    return false;
  }

  if (operatorStatus === 'missing') {
    return false;
  }

  return capability.autopilotEnabled && operatorAutopilotEnabled;
};
