import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { DemoScenario } from './demoScenarios';
import { InventoryTableCopyVariant, isOperatorsOnlyCopyVariant } from './inventoryTableCopyVariant';
import { hasOperatorSettings } from './operatorSettingsRegistry';
import { CapabilityInstallStatus, CapabilityInventoryItem } from './types';

type ShouldShowOperatorSettingsOptions = {
  copyVariant?: InventoryTableCopyVariant;
  isLiveScenario?: boolean;
  scenario?: Pick<DemoScenario, 'operatorAdditionalConfigPending'>;
};

export const shouldShowOperatorSettings = (
  operatorName: VirtualizationFeatureOperators,
  operatorStatus: CapabilityInstallStatus,
  capability: CapabilityInventoryItem,
  operatorAutopilotEnabled: boolean,
  options: ShouldShowOperatorSettingsOptions = {},
): boolean => {
  if (operatorStatus === 'missing' || !hasOperatorSettings(operatorName)) {
    return false;
  }

  const pendingList = options.scenario?.operatorAdditionalConfigPending;
  if (!options.isLiveScenario && pendingList !== undefined && !pendingList.includes(operatorName)) {
    return false;
  }

  if (isOperatorsOnlyCopyVariant(options.copyVariant ?? 'autopilot')) {
    return true;
  }

  return capability.autopilotEnabled && operatorAutopilotEnabled;
};
