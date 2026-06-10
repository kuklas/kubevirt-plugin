import { TFunction } from 'i18next';

import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { filterBundleOperatorNames } from './capabilityOperatorConstants';
import { CapabilityOperatorRow } from './getCapabilityOperatorOverview';
import { getManagedAssetDisplayLabel } from './getManagedAssetDisplayLabel';
import { getOperatorCatalogLabel } from './getOperatorCatalogLabel';
import { resolveCapabilityAssetStates } from './resolveCapabilityAssetStates';
import { CapabilityInventoryItem } from './types';

export const normalizeCapabilityInventorySearchQuery = (searchQuery: string): string =>
  searchQuery.trim().toLowerCase();

const getCapabilityFeatureSearchableText = (item: CapabilityInventoryItem): string =>
  [item.title, item.description, item.id].join(' ').toLowerCase();

const getCapabilityOperatorSearchableText = (
  operatorNames: VirtualizationFeatureOperators[],
  t: TFunction,
): string =>
  filterBundleOperatorNames(operatorNames)
    .flatMap((operatorName) => [operatorName, getOperatorCatalogLabel(operatorName, t)])
    .join(' ')
    .toLowerCase();

const getCapabilityAssetSearchableText = (item: CapabilityInventoryItem, t: TFunction): string =>
  resolveCapabilityAssetStates(item)
    .flatMap((asset) => [asset.asset, getManagedAssetDisplayLabel(asset.asset, t)])
    .join(' ')
    .toLowerCase();

export const getCapabilityInventorySearchableText = (
  item: CapabilityInventoryItem,
  t: TFunction,
): string =>
  [
    getCapabilityFeatureSearchableText(item),
    getCapabilityOperatorSearchableText(item.operators, t),
    getCapabilityAssetSearchableText(item, t),
  ]
    .join(' ')
    .toLowerCase();

export const filterCapabilityInventoryItems = (
  items: CapabilityInventoryItem[],
  searchQuery: string,
  t: TFunction,
): CapabilityInventoryItem[] => {
  const normalizedQuery = normalizeCapabilityInventorySearchQuery(searchQuery);

  if (!normalizedQuery) {
    return items;
  }

  return items.filter((item) =>
    getCapabilityInventorySearchableText(item, t).includes(normalizedQuery),
  );
};

const getOperatorRowSearchableText = (operatorRow: CapabilityOperatorRow): string =>
  [operatorRow.operatorName, operatorRow.label].join(' ').toLowerCase();

export const filterCapabilityOperatorRows = (
  operatorRows: CapabilityOperatorRow[],
  capability: CapabilityInventoryItem,
  searchQuery: string,
): CapabilityOperatorRow[] => {
  const normalizedQuery = normalizeCapabilityInventorySearchQuery(searchQuery);

  if (!normalizedQuery) {
    return operatorRows;
  }

  const matchingOperators = operatorRows.filter((operatorRow) =>
    getOperatorRowSearchableText(operatorRow).includes(normalizedQuery),
  );

  if (matchingOperators.length > 0) {
    return matchingOperators;
  }

  if (getCapabilityFeatureSearchableText(capability).includes(normalizedQuery)) {
    return operatorRows;
  }

  return [];
};
