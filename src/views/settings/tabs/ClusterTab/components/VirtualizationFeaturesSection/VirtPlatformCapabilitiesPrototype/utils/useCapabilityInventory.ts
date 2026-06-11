import { useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';

import { getPlatformCapabilityDefinitions } from './capabilities';
import { getCapabilityInstallCounts } from './getCapabilityInstallCounts';
import { getCapabilityInstallStatus } from './getCapabilityInstallStatus';
import { getManualAutopilotOperatorCount } from './getManualAutopilotOperatorCount';
import { hasPlatformCapabilityErrors } from './hasPlatformCapabilityErrors';
import { resolveCapabilityAutopilotEnabled } from './resolveCapabilityAutopilotEnabled';
import { CapabilityId, CapabilityInventoryItem } from './types';

export const useCapabilityInventory = () => {
  const { t } = useKubevirtTranslation();
  const { activeScenario, demoStatusOverrides, scenarioId } = useVirtCapabilityDemo();
  const { operatorDetailsMap, operatorResourcesLoaded } = useVirtualizationFeaturesContext();
  const definitions = useMemo(() => getPlatformCapabilityDefinitions(t), [t]);
  const isLiveScenario = scenarioId === 'live';

  const autopilotPreferences = useVirtPlatformCapabilitiesAutopilot();

  const items: CapabilityInventoryItem[] = useMemo(() => {
    const getAutopilotEnabled = (
      id: CapabilityId,
      installStatus: CapabilityInventoryItem['installStatus'],
    ) =>
      resolveCapabilityAutopilotEnabled(
        installStatus,
        autopilotPreferences.autopilotById,
        id,
        autopilotPreferences.isGlobalAutopilotEnabled,
      );

    if (isLiveScenario) {
      return definitions.map((definition) => {
        const installStatus = getCapabilityInstallStatus(definition, operatorDetailsMap);
        return {
          ...definition,
          autopilotEnabled: getAutopilotEnabled(definition.id, installStatus),
          installStatus,
        };
      });
    }

    return definitions.map((definition) => {
      const installStatus =
        demoStatusOverrides[definition.id] ??
        activeScenario.statusByCapability[definition.id] ??
        'missing';

      return {
        ...definition,
        autopilotEnabled: getAutopilotEnabled(definition.id, installStatus),
        installStatus,
      };
    });
  }, [
    activeScenario.statusByCapability,
    autopilotPreferences.autopilotById,
    autopilotPreferences.isGlobalAutopilotEnabled,
    definitions,
    demoStatusOverrides,
    isLiveScenario,
    operatorDetailsMap,
  ]);

  const counts = useMemo(
    () =>
      getCapabilityInstallCounts(definitions, {
        isLiveScenario,
        operatorDetailsMap,
        statusByCapability: {
          ...activeScenario.statusByCapability,
          ...demoStatusOverrides,
        },
      }),
    [
      activeScenario.statusByCapability,
      definitions,
      demoStatusOverrides,
      isLiveScenario,
      operatorDetailsMap,
    ],
  );

  const hasMissingCapabilities = counts.missing > 0;
  const hasDegradedCapabilities = counts.degraded > 0;
  const hasCapabilityErrors = useMemo(() => hasPlatformCapabilityErrors(items, t), [items, t]);
  const hasInstallingCapabilities = counts.installing > 0;
  const allHealthy = counts.healthy === counts.total && counts.total > 0;

  const manualAutopilotOperatorCount = useMemo(
    () =>
      getManualAutopilotOperatorCount(
        items,
        autopilotPreferences.disabledOperatorsById,
        autopilotPreferences.isGlobalAutopilotEnabled,
        operatorDetailsMap,
        isLiveScenario,
      ),
    [
      autopilotPreferences.disabledOperatorsById,
      autopilotPreferences.isGlobalAutopilotEnabled,
      isLiveScenario,
      items,
      operatorDetailsMap,
    ],
  );

  const loaded = isLiveScenario ? operatorResourcesLoaded : activeScenario.loaded;

  return {
    allHealthy,
    counts,
    hasCapabilityErrors,
    hasDegradedCapabilities,
    hasInstallingCapabilities,
    hasMissingCapabilities,
    items,
    loaded,
    manualAutopilotOperatorCount,
    ...autopilotPreferences,
  };
};
