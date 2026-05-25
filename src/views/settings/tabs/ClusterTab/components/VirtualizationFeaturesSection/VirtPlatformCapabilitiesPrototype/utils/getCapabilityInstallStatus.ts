import {
  FENCE_AGENTS_OPERATOR_NAME,
  NODE_HEALTH_OPERATOR_NAME,
} from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/constants';
import { InstallState } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';
import { OperatorDetailsMap } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/types';
import { getHighAvailabilityInstallState } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/VirtualizationFeaturesWizard/components/SummaryStep/components/HighAvailabilitySection/utils/utils';

import { CapabilityInstallStatus, PlatformCapabilityDefinition } from './types';

const mapInstallState = (installState?: InstallState): CapabilityInstallStatus => {
  switch (installState) {
    case InstallState.INSTALLED:
      return 'healthy';
    case InstallState.NOT_INSTALLED:
      return 'missing';
    case InstallState.INSTALLING:
      return 'installing';
    case InstallState.FAILED:
      return 'degraded';
    default:
      return 'missing';
  }
};

const getAggregatedInstallState = (
  capability: PlatformCapabilityDefinition,
  operatorDetailsMap?: OperatorDetailsMap,
): InstallState | undefined => {
  if (capability.id === 'high-availability') {
    const nhc = operatorDetailsMap?.[NODE_HEALTH_OPERATOR_NAME]?.installState;
    const far = operatorDetailsMap?.[FENCE_AGENTS_OPERATOR_NAME]?.installState;
    return getHighAvailabilityInstallState(nhc, far);
  }

  const states = capability.operators.map(
    (operator) => operatorDetailsMap?.[operator]?.installState,
  );
  if (states.some((state) => state === InstallState.NOT_INSTALLED)) {
    return InstallState.NOT_INSTALLED;
  }
  if (states.some((state) => state === InstallState.INSTALLING)) {
    return InstallState.INSTALLING;
  }
  if (states.some((state) => state === InstallState.FAILED)) {
    return InstallState.FAILED;
  }
  if (states.every((state) => state === InstallState.INSTALLED)) {
    return InstallState.INSTALLED;
  }

  return InstallState.UNKNOWN;
};

export const getCapabilityInstallStatus = (
  capability: PlatformCapabilityDefinition,
  operatorDetailsMap?: OperatorDetailsMap,
): CapabilityInstallStatus =>
  mapInstallState(getAggregatedInstallState(capability, operatorDetailsMap));
