import { TFunction } from 'i18next';

import { filterCapabilityInventoryItems } from './filterCapabilityInventoryItems';
import { CapabilityInventoryItem } from './types';

export type AdvancedBundleInstallFilter =
  | 'all'
  | 'installed'
  | 'installing'
  | 'needs-attention'
  | 'not-installed';

const matchesInstallFilter = (
  item: CapabilityInventoryItem,
  installFilter: AdvancedBundleInstallFilter,
): boolean => {
  if (installFilter === 'all') {
    return true;
  }

  if (installFilter === 'not-installed') {
    return item.installStatus === 'missing';
  }

  if (installFilter === 'installed') {
    return item.installStatus === 'healthy';
  }

  if (installFilter === 'installing') {
    return item.installStatus === 'installing';
  }

  return item.installStatus === 'degraded';
};

export const filterAdvancedBundleInventoryItems = (
  items: CapabilityInventoryItem[],
  searchQuery: string,
  installFilter: AdvancedBundleInstallFilter,
  t: TFunction,
): CapabilityInventoryItem[] =>
  filterCapabilityInventoryItems(items, searchQuery, t).filter((item) =>
    matchesInstallFilter(item, installFilter),
  );
