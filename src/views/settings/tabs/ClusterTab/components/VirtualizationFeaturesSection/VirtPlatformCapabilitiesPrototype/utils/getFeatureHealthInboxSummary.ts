import { TFunction } from 'i18next';

import { FeatureHealthInboxDisplay } from './getFeatureHealthInboxDisplay';
import { CapabilityInventoryItem } from './types';

export type FeatureHealthInboxSummary =
  | {
      kind: 'all-good';
      title: string;
      totalCount: number;
    }
  | {
      kind: 'needs-action';
      needsActionCount: number;
      title: string;
      totalCount: number;
    };

export const getFeatureHealthInboxSummary = (
  items: CapabilityInventoryItem[],
  displaysById: Record<CapabilityInventoryItem['id'], FeatureHealthInboxDisplay>,
  t: TFunction,
): FeatureHealthInboxSummary => {
  const totalCount = items.length;
  const needsActionCount = items.filter(
    (item) => displaysById[item.id]?.filterCategory === 'needs-action',
  ).length;

  if (needsActionCount === 0) {
    return {
      kind: 'all-good',
      title: t('All recommended features are up to date'),
      totalCount,
    };
  }

  return {
    kind: 'needs-action',
    needsActionCount,
    title:
      needsActionCount === 1
        ? t('1 feature needs your attention')
        : t('{{count}} features need your attention', { count: needsActionCount }),
    totalCount,
  };
};
