import { TFunction } from 'i18next';

import { filterAdvancedBundleInventoryItems } from './filterAdvancedBundleInventoryItems';
import { AdvancedBundleInstallFilter } from './filterAdvancedBundleInventoryItems';
import { BundleFeatureSummary } from './getBundleFeatureSummaries';

export type RecommendedBundleInstallFilter = Extract<
  AdvancedBundleInstallFilter,
  'all' | 'installed' | 'not-installed'
>;

export const filterRecommendedBundleFeatureSummaries = (
  featureSummaries: BundleFeatureSummary[],
  searchQuery: string,
  installFilter: RecommendedBundleInstallFilter,
  t: TFunction,
): BundleFeatureSummary[] => {
  const filteredItems = filterAdvancedBundleInventoryItems(
    featureSummaries.map((summary) => summary.capability),
    searchQuery,
    installFilter,
    t,
  );
  const filteredIds = new Set(filteredItems.map((item) => item.id));

  return featureSummaries.filter((summary) => filteredIds.has(summary.capability.id));
};

export const getRecommendedBundleInstallFilterCounts = (
  featureSummaries: BundleFeatureSummary[],
): { all: number; installed: number; notInstalled: number } => {
  const installed = featureSummaries.filter(
    ({ capability }) => capability.installStatus === 'healthy',
  ).length;

  return {
    all: featureSummaries.length,
    installed,
    notInstalled: featureSummaries.length - installed,
  };
};
