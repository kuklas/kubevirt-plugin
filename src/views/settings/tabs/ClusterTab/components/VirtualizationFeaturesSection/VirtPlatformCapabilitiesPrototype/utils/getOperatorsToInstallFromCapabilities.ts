import {
  InstallState,
  OperatorsToInstall,
} from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';
import { OperatorDetailsMap } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/types';

import { CapabilityInventoryItem } from './types';

export const getOperatorsToInstallFromCapabilities = (
  items: CapabilityInventoryItem[],
  operatorDetailsMap?: OperatorDetailsMap,
): OperatorsToInstall => {
  const operatorsToInstall: OperatorsToInstall = {};

  items.forEach((capability) => {
    if (capability.installStatus !== 'missing') {
      return;
    }

    capability.operators.forEach((operatorName) => {
      const installState = operatorDetailsMap?.[operatorName]?.installState;
      if (installState === InstallState.NOT_INSTALLED) {
        operatorsToInstall[operatorName] = true;
      }
    });
  });

  return operatorsToInstall;
};
