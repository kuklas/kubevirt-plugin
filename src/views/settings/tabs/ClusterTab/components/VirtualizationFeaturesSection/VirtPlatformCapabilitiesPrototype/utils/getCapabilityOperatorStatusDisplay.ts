import { TFunction } from 'i18next';

import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';
import { OperatorDetailsMap } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/types';

import {
  getCapabilityOperatorOverview,
  getMissingOperatorsForCapability,
} from './getCapabilityOperatorOverview';
import { FeatureHealthInboxDisplay } from './getFeatureHealthInboxDisplay';
import { getFeatureOperatorStatusDisplay } from './getFeatureOperatorStatusDisplay';
import { CapabilityId, CapabilityInventoryItem } from './types';

type GetCapabilityOperatorStatusDisplayParams = {
  alternativeOperatorsById: Partial<
    Record<CapabilityId, Partial<Record<VirtualizationFeatureOperators, boolean>>>
  >;
  isLiveScenario: boolean;
  operatorDetailsMap: OperatorDetailsMap;
  t: TFunction;
};

export const getCapabilityOperatorStatusDisplay = (
  capability: CapabilityInventoryItem,
  {
    alternativeOperatorsById,
    isLiveScenario,
    operatorDetailsMap,
    t,
  }: GetCapabilityOperatorStatusDisplayParams,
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

  return getFeatureOperatorStatusDisplay(capability, operatorOverview, missingOperators.length, t);
};
