import { TFunction } from 'i18next';

import { CapabilityInventoryItem } from './types';

export const getMissingRecommendedBundleFeatures = (
  items: CapabilityInventoryItem[],
): CapabilityInventoryItem[] => items.filter((item) => item.installStatus === 'missing');

export const getInstalledRecommendedBundleFeatureCount = (
  items: CapabilityInventoryItem[],
): number => items.filter((item) => item.installStatus === 'healthy').length;

export const getRecommendedBundleInstallSummaryLabel = (
  t: TFunction,
  items: CapabilityInventoryItem[],
): string =>
  t('{{installed}} out of {{total}} installed', {
    installed: getInstalledRecommendedBundleFeatureCount(items),
    total: items.length,
  });

export const getRecommendedBundleInstallButtonLabel = (
  t: TFunction,
  items: CapabilityInventoryItem[],
): string => {
  const missingFeatures = getMissingRecommendedBundleFeatures(items);

  if (missingFeatures.length === 0) {
    return t('Bundle installed');
  }

  if (missingFeatures.length === items.length) {
    return t('Install bundle');
  }

  if (missingFeatures.length === 1) {
    return t('Install missing');
  }

  return t('Install all missing');
};
