import { useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';

import { getPlatformCapabilityDefinitions } from './capabilities';
import { getCapabilityInstallCounts } from './getCapabilityInstallCounts';

/** Install counts aligned with the features table and demo scenarios. */
export const useCapabilityInstallCounts = () => {
  const { t } = useKubevirtTranslation();
  const { operatorDetailsMap } = useVirtualizationFeaturesContext();
  const { activeScenario, demoStatusOverrides, scenarioId } = useVirtCapabilityDemo();
  const definitions = useMemo(() => getPlatformCapabilityDefinitions(t), [t]);
  const isLiveScenario = scenarioId === 'live';

  return useMemo(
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
};
