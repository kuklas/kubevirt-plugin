import { useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';

import { getCapabilityManagedOperatorCounts } from './getCapabilityManagedOperatorCounts';
import { getCapabilityOperatorRows } from './getCapabilityOperatorOverview';
import { CapabilityInventoryItem } from './types';

export const useCapabilityManagedOperatorCounts = (capability: CapabilityInventoryItem) => {
  const { t } = useKubevirtTranslation();
  const { scenarioId } = useVirtCapabilityDemo();
  const { operatorDetailsMap } = useVirtualizationFeaturesContext();
  const { disabledOperatorsById } = useVirtPlatformCapabilitiesAutopilot();
  const isLiveScenario = scenarioId === 'live';
  const disabledOperators = disabledOperatorsById?.[capability.id];

  return useMemo(() => {
    const operatorRows = getCapabilityOperatorRows(
      capability,
      operatorDetailsMap,
      isLiveScenario,
      t,
    );

    return getCapabilityManagedOperatorCounts(capability, operatorRows, disabledOperators);
  }, [capability, disabledOperators, isLiveScenario, operatorDetailsMap, t]);
};
