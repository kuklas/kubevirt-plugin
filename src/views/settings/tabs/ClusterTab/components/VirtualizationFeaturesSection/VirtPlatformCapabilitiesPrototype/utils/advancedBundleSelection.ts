import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { filterBundleOperatorNames } from './capabilityOperatorConstants';
import { BundleFeatureSummary } from './getBundleFeatureSummaries';
import { CapabilityOperatorRow } from './getCapabilityOperatorOverview';
import { CapabilityInventoryItem } from './types';

export type AdvancedBundleSelection = Partial<Record<VirtualizationFeatureOperators, boolean>>;

export const isOperatorSelectableForBundleInstall = ({
  status,
  usingAlternativeSolution,
}: Pick<CapabilityOperatorRow, 'status' | 'usingAlternativeSolution'>): boolean =>
  status === 'missing' && !usingAlternativeSolution;

export const getCapabilityBundleOperatorNames = (
  capability: CapabilityInventoryItem,
): VirtualizationFeatureOperators[] => filterBundleOperatorNames(capability.operators);

const getCapabilitySelectableOperatorNames = (
  capability: CapabilityInventoryItem,
  selectableOperatorNames?: VirtualizationFeatureOperators[],
): VirtualizationFeatureOperators[] =>
  selectableOperatorNames ?? getCapabilityBundleOperatorNames(capability);

const getFeatureSelectableOperatorNames = (
  feature: BundleFeatureSummary,
): VirtualizationFeatureOperators[] => feature.selectableOperatorNames ?? feature.operatorNames;

export const isCapabilityFullyInstalled = (
  selectableOperatorNames: VirtualizationFeatureOperators[],
): boolean => selectableOperatorNames.length === 0;

export const isCapabilityFullySelected = (
  capability: CapabilityInventoryItem,
  selection: AdvancedBundleSelection,
  selectableOperatorNames?: VirtualizationFeatureOperators[],
): boolean => {
  const operatorNames = getCapabilitySelectableOperatorNames(capability, selectableOperatorNames);

  return operatorNames.length > 0 && operatorNames.every((operatorName) => selection[operatorName]);
};

export const isCapabilityPartiallySelected = (
  capability: CapabilityInventoryItem,
  selection: AdvancedBundleSelection,
  selectableOperatorNames?: VirtualizationFeatureOperators[],
): boolean => {
  const operatorNames = getCapabilitySelectableOperatorNames(capability, selectableOperatorNames);
  const selectedCount = operatorNames.filter((operatorName) => selection[operatorName]).length;

  return selectedCount > 0 && selectedCount < operatorNames.length;
};

export const getCapabilityBundleCheckboxCheckedState = (
  capability: CapabilityInventoryItem,
  selection: AdvancedBundleSelection,
  selectableOperatorNames: VirtualizationFeatureOperators[],
): boolean | null => {
  if (isCapabilityFullyInstalled(selectableOperatorNames)) {
    return false;
  }

  if (isCapabilityFullySelected(capability, selection, selectableOperatorNames)) {
    return true;
  }

  if (isCapabilityPartiallySelected(capability, selection, selectableOperatorNames)) {
    return null;
  }

  return false;
};

export const setCapabilitySelection = (
  selection: AdvancedBundleSelection,
  capability: CapabilityInventoryItem,
  selected: boolean,
  selectableOperatorNames?: VirtualizationFeatureOperators[],
): AdvancedBundleSelection => {
  const nextSelection = { ...selection };
  const operatorNames = getCapabilitySelectableOperatorNames(capability, selectableOperatorNames);

  operatorNames.forEach((operatorName) => {
    if (selected) {
      nextSelection[operatorName] = true;
    } else {
      delete nextSelection[operatorName];
    }
  });

  return nextSelection;
};

export const getSelectedBundleOperators = (
  selection: AdvancedBundleSelection,
): VirtualizationFeatureOperators[] =>
  (Object.entries(selection) as [VirtualizationFeatureOperators, boolean][])
    .filter(([, selected]) => selected)
    .map(([operatorName]) => operatorName);

export const isFeatureFullySelected = (
  feature: BundleFeatureSummary,
  selection: AdvancedBundleSelection,
): boolean => {
  const operatorNames = getFeatureSelectableOperatorNames(feature);

  return operatorNames.length > 0 && operatorNames.every((operatorName) => selection[operatorName]);
};

export const isFeaturePartiallySelected = (
  feature: BundleFeatureSummary,
  selection: AdvancedBundleSelection,
): boolean => {
  const operatorNames = getFeatureSelectableOperatorNames(feature);
  const selectedCount = operatorNames.filter((operatorName) => selection[operatorName]).length;

  return selectedCount > 0 && selectedCount < operatorNames.length;
};

export const setFeatureSelection = (
  selection: AdvancedBundleSelection,
  feature: BundleFeatureSummary,
  selected: boolean,
): AdvancedBundleSelection => {
  const nextSelection = { ...selection };

  getFeatureSelectableOperatorNames(feature).forEach((operatorName) => {
    if (selected) {
      nextSelection[operatorName] = true;
    } else {
      delete nextSelection[operatorName];
    }
  });

  return nextSelection;
};

export const setOperatorSelection = (
  selection: AdvancedBundleSelection,
  operatorName: VirtualizationFeatureOperators,
  selected: boolean,
): AdvancedBundleSelection => {
  const nextSelection = { ...selection };

  if (selected) {
    nextSelection[operatorName] = true;
  } else {
    delete nextSelection[operatorName];
  }

  return nextSelection;
};

export const getAllBundleOperatorsFromFeatures = (
  featureSummaries: BundleFeatureSummary[],
): VirtualizationFeatureOperators[] =>
  featureSummaries.flatMap((feature) => getFeatureSelectableOperatorNames(feature));

export const isAllBundleOperatorsSelected = (
  featureSummaries: BundleFeatureSummary[],
  selection: AdvancedBundleSelection,
): boolean => {
  const operatorNames = getAllBundleOperatorsFromFeatures(featureSummaries);

  return operatorNames.length > 0 && operatorNames.every((operatorName) => selection[operatorName]);
};

export const setAllBundleOperatorsSelection = (
  featureSummaries: BundleFeatureSummary[],
  selected: boolean,
): AdvancedBundleSelection => {
  if (!selected) {
    return {};
  }

  return getAllBundleOperatorsFromFeatures(featureSummaries).reduce<AdvancedBundleSelection>(
    (nextSelection, operatorName) => {
      nextSelection[operatorName] = true;
      return nextSelection;
    },
    {},
  );
};

export const getFilteredBundleOperatorNames = (
  featureSummaries: BundleFeatureSummary[],
): VirtualizationFeatureOperators[] => getAllBundleOperatorsFromFeatures(featureSummaries);

export const getSelectedFilteredBundleOperatorCount = (
  featureSummaries: BundleFeatureSummary[],
  selection: AdvancedBundleSelection,
): number => {
  const filteredOperatorNames = new Set(getFilteredBundleOperatorNames(featureSummaries));

  return getSelectedBundleOperators(selection).filter((operatorName) =>
    filteredOperatorNames.has(operatorName),
  ).length;
};

export const isAllFilteredBundleOperatorsSelected = (
  featureSummaries: BundleFeatureSummary[],
  selection: AdvancedBundleSelection,
): boolean => {
  const operatorNames = getFilteredBundleOperatorNames(featureSummaries);

  return operatorNames.length > 0 && operatorNames.every((operatorName) => selection[operatorName]);
};

export const isSomeFilteredBundleOperatorsSelected = (
  featureSummaries: BundleFeatureSummary[],
  selection: AdvancedBundleSelection,
): boolean => getSelectedFilteredBundleOperatorCount(featureSummaries, selection) > 0;

export const setFilteredBundleOperatorsSelection = (
  selection: AdvancedBundleSelection,
  featureSummaries: BundleFeatureSummary[],
  selected: boolean,
): AdvancedBundleSelection => {
  const nextSelection = { ...selection };

  getFilteredBundleOperatorNames(featureSummaries).forEach((operatorName) => {
    if (selected) {
      nextSelection[operatorName] = true;
    } else {
      delete nextSelection[operatorName];
    }
  });

  return nextSelection;
};
