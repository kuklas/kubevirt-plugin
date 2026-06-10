import { CapabilityOperatorCatalogEntry } from './capabilityOperatorCatalogEntries';
import { CapabilityInstallStatus } from './types';

export type CapabilityOperatorCatalogSortOption = 'name' | 'relevance' | 'status';

const INSTALL_STATUS_SORT_RANK: Record<CapabilityInstallStatus, number> = {
  degraded: 2,
  healthy: 3,
  installing: 1,
  missing: 0,
};

const compareOperatorNames = (
  left: CapabilityOperatorCatalogEntry,
  right: CapabilityOperatorCatalogEntry,
): number =>
  left.operatorRow.label.localeCompare(right.operatorRow.label, undefined, {
    sensitivity: 'base',
  });

const getOperatorStatusRank = (entry: CapabilityOperatorCatalogEntry): number => {
  if (entry.operatorRow.usingAlternativeSolution) {
    return INSTALL_STATUS_SORT_RANK.healthy;
  }

  return INSTALL_STATUS_SORT_RANK[entry.operatorRow.status];
};

export const sortCapabilityOperatorCatalogEntries = (
  entries: CapabilityOperatorCatalogEntry[],
  sortOption: CapabilityOperatorCatalogSortOption,
): CapabilityOperatorCatalogEntry[] => {
  if (sortOption === 'relevance') {
    return entries;
  }

  const sorted = [...entries];

  if (sortOption === 'name') {
    return sorted.sort(compareOperatorNames);
  }

  return sorted.sort((left, right) => {
    const rankDelta = getOperatorStatusRank(left) - getOperatorStatusRank(right);

    if (rankDelta !== 0) {
      return rankDelta;
    }

    return compareOperatorNames(left, right);
  });
};
