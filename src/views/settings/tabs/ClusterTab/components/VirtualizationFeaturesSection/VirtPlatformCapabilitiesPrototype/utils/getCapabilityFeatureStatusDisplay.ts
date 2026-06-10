import { TFunction } from 'i18next';

import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';
import { OperatorDetailsMap } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/types';

import {
  getCapabilityOperatorOverview,
  getMissingOperatorsForCapability,
} from './getCapabilityOperatorOverview';
import {
  FeatureHealthInboxDisplay,
  getFeatureConfigurationStatusDisplay,
} from './getFeatureHealthInboxDisplay';
import { getCapabilityRecommendationStatus } from './getRecommendationStatusDisplay';
import { CapabilityId, CapabilityInventoryItem } from './types';

type GetCapabilityFeatureStatusDisplayParams = {
  alignedManagedObjects?: Record<string, boolean>;
  alternativeOperatorsById: Partial<
    Record<CapabilityId, Partial<Record<VirtualizationFeatureOperators, boolean>>>
  >;
  disabledAssets?: Record<string, boolean>;
  disabledOperators?: Partial<Record<VirtualizationFeatureOperators, boolean>>;
  isLiveScenario: boolean;
  operatorDetailsMap: OperatorDetailsMap;
  t: TFunction;
};

export const getCapabilityFeatureStatusDisplay = (
  capability: CapabilityInventoryItem,
  {
    alignedManagedObjects,
    alternativeOperatorsById,
    disabledAssets,
    disabledOperators,
    isLiveScenario,
    operatorDetailsMap,
    t,
  }: GetCapabilityFeatureStatusDisplayParams,
): FeatureHealthInboxDisplay => {
  const operatorOverview = getCapabilityOperatorOverview(
    capability,
    operatorDetailsMap,
    isLiveScenario,
    alternativeOperatorsById,
  );
  const missingOperators = getMissingOperatorsForCapability(
    capability,
    operatorDetailsMap,
    isLiveScenario,
    alternativeOperatorsById,
  );
  const recommendationDisplay = getCapabilityRecommendationStatus(
    capability,
    disabledAssets,
    disabledOperators,
    alignedManagedObjects,
    t,
  );

  return getFeatureConfigurationStatusDisplay(
    capability,
    operatorOverview,
    recommendationDisplay,
    missingOperators.length,
    t,
  );
};
