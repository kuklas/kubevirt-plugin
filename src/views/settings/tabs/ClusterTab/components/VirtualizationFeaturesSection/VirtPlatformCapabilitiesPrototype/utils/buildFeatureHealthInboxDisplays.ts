import { TFunction } from 'i18next';

import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';
import { OperatorDetailsMap } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/types';

import {
  getCapabilityOperatorOverview,
  getMissingOperatorsForCapability,
} from './getCapabilityOperatorOverview';
import {
  FeatureHealthInboxDisplay,
  getFeatureHealthInboxDisplay,
} from './getFeatureHealthInboxDisplay';
import { getCapabilityRecommendationStatus } from './getRecommendationStatusDisplay';
import { CapabilityId, CapabilityInventoryItem } from './types';

type BuildFeatureHealthInboxDisplaysParams = {
  alignedManagedObjectsById: Partial<Record<CapabilityId, Record<string, boolean>>>;
  alternativeOperatorsById: Partial<
    Record<CapabilityId, Partial<Record<VirtualizationFeatureOperators, boolean>>>
  >;
  disabledAssetsById: Partial<Record<CapabilityId, Record<string, boolean>>>;
  disabledOperatorsById: Partial<
    Record<CapabilityId, Partial<Record<VirtualizationFeatureOperators, boolean>>>
  >;
  isLiveScenario: boolean;
  items: CapabilityInventoryItem[];
  operatorDetailsMap: OperatorDetailsMap;
  t: TFunction;
};

export const buildFeatureHealthInboxDisplays = ({
  alignedManagedObjectsById,
  alternativeOperatorsById,
  disabledAssetsById,
  disabledOperatorsById,
  isLiveScenario,
  items,
  operatorDetailsMap,
  t,
}: BuildFeatureHealthInboxDisplaysParams): Record<CapabilityId, FeatureHealthInboxDisplay> =>
  items.reduce((acc, capability) => {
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
      disabledAssetsById[capability.id],
      disabledOperatorsById[capability.id],
      alignedManagedObjectsById[capability.id],
      t,
    );

    acc[capability.id] = getFeatureHealthInboxDisplay(
      capability,
      operatorOverview,
      recommendationDisplay,
      missingOperators.length,
      t,
    );

    return acc;
  }, {} as Record<CapabilityId, FeatureHealthInboxDisplay>);
