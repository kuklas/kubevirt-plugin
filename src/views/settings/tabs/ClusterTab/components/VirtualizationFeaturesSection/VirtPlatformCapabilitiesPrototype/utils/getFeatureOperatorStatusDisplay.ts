import { TFunction } from 'i18next';

import { CapabilityOperatorOverview } from './getCapabilityOperatorOverview';
import { FeatureHealthInboxDisplay } from './getFeatureHealthInboxDisplay';
import { CapabilityInventoryItem } from './types';

/** Status column for operator-bundle layout: Healthy or Needs attention. */
export const getFeatureOperatorStatusDisplay = (
  capability: CapabilityInventoryItem,
  operatorOverview: CapabilityOperatorOverview,
  missingOperatorCount: number,
  t: TFunction,
): FeatureHealthInboxDisplay => {
  if (missingOperatorCount > 0) {
    return {
      action: null,
      actionLabel: null,
      filterCategory: 'needs-action',
      helpText: t('Install operators before operator health can be evaluated.'),
      subtitle: '—',
      tone: 'muted',
    };
  }

  if (operatorOverview.failedCount > 0 || capability.installStatus === 'degraded') {
    return {
      action: 'view',
      actionLabel: t('View'),
      filterCategory: 'needs-action',
      helpText: t(
        'One or more operators failed or are degraded. Expand the feature to review operator status.',
      ),
      subtitle: t('Needs attention'),
      tone: 'danger',
    };
  }

  if (operatorOverview.installingCount > 0 || capability.installStatus === 'installing') {
    return {
      action: null,
      actionLabel: null,
      filterCategory: 'needs-action',
      helpText: t('One or more operators are still installing.'),
      subtitle: t('Needs attention'),
      tone: 'warning',
    };
  }

  const usesAlternativeSolutions =
    operatorOverview.alternativeCount > 0 &&
    operatorOverview.alternativeCount === operatorOverview.totalCount;

  return {
    action: null,
    actionLabel: null,
    filterCategory: 'up-to-date',
    helpText: usesAlternativeSolutions
      ? t('All required operators are satisfied by alternative solutions.')
      : t('All required operators are installed and healthy.'),
    subtitle: t('Healthy'),
    tone: 'success',
  };
};
