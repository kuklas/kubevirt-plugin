import { useEffect } from 'react';

import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { getOperatorsToInstallFromCapabilities } from './getOperatorsToInstallFromCapabilities';
import { useCapabilityInventory } from './useCapabilityInventory';

export const usePreselectBundleOperators = (): void => {
  const { items } = useCapabilityInventory();
  const { operatorDetailsMap, operatorResourcesLoaded, updateInstallRequests } =
    useVirtualizationFeaturesContext();

  useEffect(() => {
    if (!operatorResourcesLoaded || !updateInstallRequests) {
      return;
    }

    updateInstallRequests(getOperatorsToInstallFromCapabilities(items, operatorDetailsMap));
  }, [items, operatorDetailsMap, operatorResourcesLoaded, updateInstallRequests]);
};
