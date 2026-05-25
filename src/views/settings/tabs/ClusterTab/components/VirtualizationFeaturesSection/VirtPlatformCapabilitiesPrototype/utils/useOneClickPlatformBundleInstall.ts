import { useCallback, useMemo } from 'react';

import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { areMissingCapabilitiesAutopilotEnabled } from './autopilotInstallUtils';
import { getOperatorsToInstallFromCapabilities } from './getOperatorsToInstallFromCapabilities';
import { useCapabilityInventory } from './useCapabilityInventory';
import { useInstallPlatformBundle } from './useInstallPlatformBundle';
import { usePreselectBundleOperators } from './usePreselectBundleOperators';

export const useOneClickPlatformBundleInstall = () => {
  const {
    autopilotById,
    hasDegradedCapabilities,
    hasInstallingCapabilities,
    hasMissingCapabilities,
    items,
  } = useCapabilityInventory();
  const { operatorDetailsMap } = useVirtualizationFeaturesContext();
  const { canInstallOperators, canInstallOperatorsLoaded, installBundle, isInstallReady } =
    useInstallPlatformBundle();

  usePreselectBundleOperators();

  const missingCapabilitiesAutopilotEnabled = useMemo(
    () => areMissingCapabilitiesAutopilotEnabled(items, autopilotById),
    [autopilotById, items],
  );

  const canInstall = useMemo(
    () =>
      hasMissingCapabilities &&
      !hasDegradedCapabilities &&
      !hasInstallingCapabilities &&
      isInstallReady &&
      canInstallOperatorsLoaded &&
      canInstallOperators &&
      missingCapabilitiesAutopilotEnabled,
    [
      canInstallOperators,
      canInstallOperatorsLoaded,
      hasDegradedCapabilities,
      hasInstallingCapabilities,
      hasMissingCapabilities,
      isInstallReady,
      missingCapabilitiesAutopilotEnabled,
    ],
  );

  const installMissingBundle = useCallback(() => {
    if (!canInstall) {
      return;
    }

    installBundle(getOperatorsToInstallFromCapabilities(items, operatorDetailsMap));
  }, [canInstall, installBundle, items, operatorDetailsMap]);

  return { canInstall, installMissingBundle };
};
