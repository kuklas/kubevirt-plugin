import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';
import { OperatorDetailsMap } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/types';

import { filterBundleOperatorNames } from './capabilityOperatorConstants';
import { getOperatorInstallStatus } from './getOperatorInstallStatus';
import { resolveOperatorAutopilotEnabled } from './resolveOperatorAutopilotEnabled';
import { CapabilityId, CapabilityInventoryItem } from './types';

const isFeatureAutopilotPaused = (
  installStatus: CapabilityInventoryItem['installStatus'],
): boolean => installStatus === 'installing' || installStatus === 'degraded';

/** Operators with autopilot on while cluster autopilot default is off. */
export const getManualAutopilotOperatorCount = (
  items: CapabilityInventoryItem[],
  disabledOperatorsById: Partial<
    Record<CapabilityId, Partial<Record<VirtualizationFeatureOperators, boolean>>>
  >,
  isGlobalAutopilotEnabled: boolean,
  operatorDetailsMap: OperatorDetailsMap | undefined,
  isLiveScenario: boolean,
): number => {
  if (isGlobalAutopilotEnabled) {
    return 0;
  }

  return items.reduce((total, capability) => {
    if (!capability.autopilotEnabled || isFeatureAutopilotPaused(capability.installStatus)) {
      return total;
    }

    const disabledOperators = disabledOperatorsById[capability.id];

    return (
      total +
      filterBundleOperatorNames(capability.operators).filter((operatorName) => {
        const operatorStatus = isLiveScenario
          ? getOperatorInstallStatus(operatorName, operatorDetailsMap)
          : capability.installStatus;

        if (operatorStatus === 'missing') {
          return false;
        }

        return resolveOperatorAutopilotEnabled(capability, operatorName, disabledOperators);
      }).length
    );
  }, 0);
};
