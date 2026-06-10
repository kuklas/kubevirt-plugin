import { useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';

import {
  buildOperatorStatusOverview,
  getOperatorStatusNavigationItems,
} from './buildOperatorStatusOverview';
import {
  buildRecommendedConfigurationOverview,
  getRecommendedConfigurationNavigationItems,
} from './buildRecommendedConfigurationOverview';
import { CapabilityInventoryItem } from './types';

export const useInventoryOverviewData = (items: CapabilityInventoryItem[]) => {
  const { t } = useKubevirtTranslation();
  const { scenarioId } = useVirtCapabilityDemo();
  const isLiveScenario = scenarioId === 'live';
  const { operatorDetailsMap } = useVirtualizationFeaturesContext();
  const {
    alignedManagedObjectsById,
    alternativeOperatorsById,
    disabledAssetsById,
    disabledOperatorsById,
  } = useVirtPlatformCapabilitiesAutopilot();

  const operatorOverview = useMemo(
    () =>
      buildOperatorStatusOverview(
        items,
        operatorDetailsMap,
        isLiveScenario,
        alternativeOperatorsById,
        t,
      ),
    [alternativeOperatorsById, isLiveScenario, items, operatorDetailsMap, t],
  );

  const configurationOverview = useMemo(
    () =>
      buildRecommendedConfigurationOverview(
        items,
        operatorDetailsMap,
        isLiveScenario,
        disabledAssetsById,
        disabledOperatorsById,
        alignedManagedObjectsById,
        t,
      ),
    [
      alignedManagedObjectsById,
      disabledAssetsById,
      disabledOperatorsById,
      isLiveScenario,
      items,
      operatorDetailsMap,
      t,
    ],
  );

  const operatorNavigationItems = useMemo(
    () => getOperatorStatusNavigationItems(operatorOverview),
    [operatorOverview],
  );

  const configurationNavigationItems = useMemo(
    () => getRecommendedConfigurationNavigationItems(configurationOverview),
    [configurationOverview],
  );

  const allAttentionItems = useMemo(
    () => [...operatorNavigationItems, ...configurationNavigationItems],
    [configurationNavigationItems, operatorNavigationItems],
  );

  const needsAttentionCount =
    operatorOverview.needsAttentionCount + configurationOverview.outOfSyncCount;

  return {
    allAttentionItems,
    configurationHealthy: configurationOverview.outOfSyncCount === 0,
    configurationMetric:
      configurationOverview.totalCount === 0
        ? '—'
        : `${configurationOverview.appliedCount}/${configurationOverview.totalCount}`,
    configurationNavigationItems,
    configurationOverview,
    needsAttention: needsAttentionCount > 0,
    needsAttentionCount,
    operatorHealthy: operatorOverview.needsAttentionCount === 0,
    operatorMetric: `${operatorOverview.healthyCount}/${operatorOverview.totalCount}`,
    operatorNavigationItems,
    operatorOverview,
  };
};
