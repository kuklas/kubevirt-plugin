import { TFunction } from 'i18next';

import { LabelProps } from '@patternfly/react-core';

import { CapabilityInventoryItem } from './types';

export type RecommendedBundleFeatureBadge = {
  color: LabelProps['color'];
  text: string;
};

export const getRecommendedBundleFeatureBadge = (
  capability: CapabilityInventoryItem,
  t: TFunction,
): RecommendedBundleFeatureBadge => {
  const statusMap: Record<CapabilityInventoryItem['installStatus'], RecommendedBundleFeatureBadge> =
    {
      degraded: { color: 'red', text: t('Needs attention') },
      healthy: { color: 'green', text: t('Installed') },
      installing: { color: 'blue', text: t('Installing') },
      missing: { color: 'orange', text: t('Not installed') },
    };

  return statusMap[capability.installStatus];
};
