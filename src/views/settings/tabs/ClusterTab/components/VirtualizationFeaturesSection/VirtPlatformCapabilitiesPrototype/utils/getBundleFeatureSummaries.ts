import { TFunction } from 'i18next';

import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';
import { OperatorDetailsMap } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/types';

import { filterBundleOperatorNames } from './capabilityOperatorConstants';
import { getMissingOperatorsForCapability } from './getCapabilityOperatorOverview';
import { getOperatorCatalogLabel } from './getOperatorCatalogLabel';
import { CapabilityId, CapabilityInventoryItem } from './types';

export type BundleFeatureSummary = {
  capability: CapabilityInventoryItem;
  operatorLabels: string[];
  operatorNames: VirtualizationFeatureOperators[];
  /** Missing operators only; used by advanced bundle picker selection. */
  selectableOperatorNames?: VirtualizationFeatureOperators[];
};

export const getBundleFeatureSummaries = (
  items: CapabilityInventoryItem[],
  t: TFunction,
): BundleFeatureSummary[] =>
  items.map((capability) => {
    const operatorNames = filterBundleOperatorNames(capability.operators);

    return {
      capability,
      operatorLabels: operatorNames.map((operatorName) => getOperatorCatalogLabel(operatorName, t)),
      operatorNames,
    };
  });

export const getAllRecommendedBundleOperators = (
  items: CapabilityInventoryItem[],
): VirtualizationFeatureOperators[] =>
  items.flatMap((item) => filterBundleOperatorNames(item.operators));

export const getAdvancedBundleFeatureSummaries = (
  items: CapabilityInventoryItem[],
  operatorDetailsMap: OperatorDetailsMap | undefined,
  isLiveScenario: boolean,
  t: TFunction,
  alternativeOperatorsById?: Partial<
    Record<CapabilityId, Partial<Record<VirtualizationFeatureOperators, boolean>>>
  >,
): BundleFeatureSummary[] =>
  getBundleFeatureSummaries(items, t).map((feature) => ({
    ...feature,
    selectableOperatorNames: getMissingOperatorsForCapability(
      feature.capability,
      operatorDetailsMap,
      isLiveScenario,
      alternativeOperatorsById,
    ),
  }));
