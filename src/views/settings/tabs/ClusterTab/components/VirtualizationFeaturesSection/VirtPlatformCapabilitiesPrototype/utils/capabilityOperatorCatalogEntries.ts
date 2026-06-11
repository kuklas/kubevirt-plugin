import { TFunction } from 'i18next';

import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';
import { OperatorDetailsMap } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/types';

import { normalizeCapabilityInventorySearchQuery } from './filterCapabilityInventoryItems';
import { CapabilityOperatorRow, getCapabilityOperatorRows } from './getCapabilityOperatorOverview';
import { getOperatorInstallLabelDisplay } from './getInstallStatusLabelDisplay';
import { getOperatorHelpDescription } from './getOperatorHelpDescription';
import { CapabilityId, CapabilityInventoryItem } from './types';

export type CapabilityOperatorCatalogEntry = {
  capability: CapabilityInventoryItem;
  operatorRow: CapabilityOperatorRow;
};

export type CapabilityOperatorCatalogFeatureFilter = 'all' | CapabilityId;

export const isCapabilityOperatorCatalogBundleFilter = (
  featureFilter: CapabilityOperatorCatalogFeatureFilter,
): boolean => featureFilter === 'all';

export type CapabilityOperatorCatalogInstallFilter = 'all' | 'installed' | 'not-installed';

export const isOperatorCatalogEntryInstalled = ({
  operatorRow,
}: CapabilityOperatorCatalogEntry): boolean =>
  !operatorRow.usingAlternativeSolution && operatorRow.status !== 'missing';

export const buildCapabilityOperatorCatalogEntries = (
  items: CapabilityInventoryItem[],
  operatorDetailsMap: OperatorDetailsMap | undefined,
  isLiveScenario: boolean,
  t: TFunction,
  alternativeOperatorsById?: Partial<
    Record<CapabilityId, Partial<Record<VirtualizationFeatureOperators, boolean>>>
  >,
): CapabilityOperatorCatalogEntry[] =>
  items.flatMap((capability) =>
    getCapabilityOperatorRows(
      capability,
      operatorDetailsMap,
      isLiveScenario,
      t,
      alternativeOperatorsById,
    ).map((operatorRow) => ({ capability, operatorRow })),
  );

export const filterCapabilityOperatorCatalogByFeature = (
  entries: CapabilityOperatorCatalogEntry[],
  featureFilter: CapabilityOperatorCatalogFeatureFilter,
): CapabilityOperatorCatalogEntry[] => {
  if (isCapabilityOperatorCatalogBundleFilter(featureFilter)) {
    return entries;
  }

  return entries.filter((entry) => entry.capability.id === featureFilter);
};

export const getCapabilityOperatorCatalogEntrySearchText = (
  entry: CapabilityOperatorCatalogEntry,
  t: TFunction,
): string =>
  [
    entry.operatorRow.label,
    entry.operatorRow.operatorName,
    entry.capability.title,
    entry.capability.description,
    getOperatorHelpDescription(entry.operatorRow.operatorName, t),
    getOperatorInstallLabelDisplay(entry.operatorRow, t).text,
    t('Installed'),
    t('Not installed'),
  ]
    .join(' ')
    .toLowerCase();

export const filterCapabilityOperatorCatalogByInstallStatus = (
  entries: CapabilityOperatorCatalogEntry[],
  installFilter: CapabilityOperatorCatalogInstallFilter,
): CapabilityOperatorCatalogEntry[] => {
  if (installFilter === 'all') {
    return entries;
  }

  return entries.filter((entry) => {
    const isInstalled = isOperatorCatalogEntryInstalled(entry);

    return installFilter === 'installed' ? isInstalled : !isInstalled;
  });
};

export const getMissingOperatorsFromCatalogEntries = (
  entries: CapabilityOperatorCatalogEntry[],
): VirtualizationFeatureOperators[] => {
  const missingOperators = new Set<VirtualizationFeatureOperators>();

  entries.forEach((entry) => {
    if (entry.operatorRow.status === 'missing' && !entry.operatorRow.usingAlternativeSolution) {
      missingOperators.add(entry.operatorRow.operatorName);
    }
  });

  return Array.from(missingOperators);
};

export const filterCapabilityOperatorCatalogBySearch = (
  entries: CapabilityOperatorCatalogEntry[],
  searchQuery: string,
  t: TFunction,
): CapabilityOperatorCatalogEntry[] => {
  const normalizedQuery = normalizeCapabilityInventorySearchQuery(searchQuery);

  if (!normalizedQuery) {
    return entries;
  }

  return entries.filter((entry) =>
    getCapabilityOperatorCatalogEntrySearchText(entry, t).includes(normalizedQuery),
  );
};
