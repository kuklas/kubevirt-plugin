import { InstallState } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';
import { OperatorDetailsMap } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/types';

import { CapabilityInstallStatus } from './types';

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

export const getOperatorInstallStatus = (
  operatorName: string,
  operatorDetailsMap?: OperatorDetailsMap,
): CapabilityInstallStatus => mapInstallState(operatorDetailsMap?.[operatorName]?.installState);
