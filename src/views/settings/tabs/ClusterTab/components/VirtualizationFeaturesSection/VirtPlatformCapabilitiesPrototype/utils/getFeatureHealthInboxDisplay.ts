import { TFunction } from 'i18next';

import { CapabilityOperatorOverview } from './getCapabilityOperatorOverview';
import { RecommendationStatusDisplay } from './getRecommendationStatusDisplay';
import { CapabilityInventoryItem } from './types';

export type FeatureHealthFilter = 'all' | 'needs-action' | 'up-to-date';

export type FeatureHealthAction = 'apply' | 'install' | 'view';

export type FeatureHealthTone = 'danger' | 'default' | 'muted' | 'success' | 'warning';

export type FeatureHealthInboxDisplay = {
  action: FeatureHealthAction | null;
  actionLabel: null | string;
  filterCategory: FeatureHealthFilter;
  helpText?: string;
  statusCategoryLabel?: string;
  statusDetailLabel?: string;
  subtitle: string;
  tone: FeatureHealthTone;
};

const buildCompoundFeatureStatusDisplay = (
  statusCategoryLabel: string,
  statusDetailLabel: string,
  display: Omit<
    FeatureHealthInboxDisplay,
    'statusCategoryLabel' | 'statusDetailLabel' | 'subtitle'
  >,
): FeatureHealthInboxDisplay => ({
  ...display,
  statusCategoryLabel,
  statusDetailLabel,
  subtitle: statusDetailLabel,
});

export const isFeatureHealthNeedsAction = (display: FeatureHealthInboxDisplay): boolean =>
  display.filterCategory === 'needs-action';

const FEATURE_STATUS_TONE_SORT_RANK: Record<FeatureHealthTone, number> = {
  danger: 0,
  default: 2,
  muted: 3,
  success: 4,
  warning: 1,
};

export const getFeatureStatusSortRank = (display: FeatureHealthInboxDisplay): number => {
  const categoryRank = display.filterCategory === 'needs-action' ? 0 : 1;

  return categoryRank * 10 + FEATURE_STATUS_TONE_SORT_RANK[display.tone];
};

export const getFeatureHealthInboxDisplay = (
  capability: CapabilityInventoryItem,
  operatorOverview: CapabilityOperatorOverview,
  recommendationDisplay: RecommendationStatusDisplay,
  missingOperatorCount: number,
  t: TFunction,
): FeatureHealthInboxDisplay => {
  const satisfiedOperators = operatorOverview.installedCount + operatorOverview.alternativeCount;

  if (operatorOverview.failedCount > 0 || capability.installStatus === 'degraded') {
    return {
      action: 'view',
      actionLabel: t('View'),
      filterCategory: 'needs-action',
      subtitle: t('Operator failed'),
      tone: 'danger',
    };
  }

  if (satisfiedOperators === 0 && missingOperatorCount > 0) {
    return {
      action: 'install',
      actionLabel: t('Install'),
      filterCategory: 'needs-action',
      subtitle: t('Not installed'),
      tone: 'warning',
    };
  }

  if (operatorOverview.installingCount > 0 || capability.installStatus === 'installing') {
    return {
      action: null,
      actionLabel: null,
      filterCategory: 'needs-action',
      subtitle: t('Installing…'),
      tone: 'default',
    };
  }

  if (missingOperatorCount > 0) {
    return {
      action: 'install',
      actionLabel: t('Install'),
      filterCategory: 'needs-action',
      subtitle:
        missingOperatorCount === 1
          ? t('1 operator not installed')
          : t('{{count}} operators not installed', { count: missingOperatorCount }),
      tone: 'warning',
    };
  }

  if (recommendationDisplay.kind === 'out-of-sync') {
    const driftCount = recommendationDisplay.driftCount ?? 1;

    return {
      action: 'apply',
      actionLabel:
        driftCount === 1
          ? t('Apply recommended')
          : t('Apply {{count}} settings', { count: driftCount }),
      filterCategory: 'needs-action',
      subtitle:
        driftCount === 1
          ? t('1 setting differs from the recommendation')
          : t('{{count}} settings differ from the recommendation', { count: driftCount }),
      tone: 'warning',
    };
  }

  if (recommendationDisplay.kind === 'needs-attention') {
    return {
      action: null,
      actionLabel: null,
      filterCategory: 'needs-action',
      subtitle: t('Some settings could not be applied'),
      tone: 'warning',
    };
  }

  if (recommendationDisplay.kind === 'applying') {
    return {
      action: null,
      actionLabel: null,
      filterCategory: 'needs-action',
      subtitle: t('Applying recommendations…'),
      tone: 'default',
    };
  }

  return {
    action: null,
    actionLabel: null,
    filterCategory: 'up-to-date',
    subtitle: t('Up to date'),
    tone: 'success',
  };
};

const isOperatorInstallBlockingConfigurationStatus = (
  capability: CapabilityInventoryItem,
  operatorOverview: CapabilityOperatorOverview,
  missingOperatorCount: number,
): boolean => {
  const satisfiedOperators = operatorOverview.installedCount + operatorOverview.alternativeCount;

  return (
    (satisfiedOperators === 0 && missingOperatorCount > 0) ||
    operatorOverview.installingCount > 0 ||
    capability.installStatus === 'installing' ||
    missingOperatorCount > 0
  );
};

/** Status column only: short labels with tooltips — not install progress. */
export const getFeatureConfigurationStatusDisplay = (
  capability: CapabilityInventoryItem,
  operatorOverview: CapabilityOperatorOverview,
  recommendationDisplay: RecommendationStatusDisplay,
  missingOperatorCount: number,
  t: TFunction,
): FeatureHealthInboxDisplay => {
  if (operatorOverview.failedCount > 0 || capability.installStatus === 'degraded') {
    return buildCompoundFeatureStatusDisplay(t('Needs attention'), t('Operator failed'), {
      action: 'view',
      actionLabel: t('View'),
      filterCategory: 'needs-action',
      helpText: t(
        'One or more operators failed or are degraded. Expand the feature to review operator status.',
      ),
      tone: 'danger',
    });
  }

  if (
    isOperatorInstallBlockingConfigurationStatus(capability, operatorOverview, missingOperatorCount)
  ) {
    return {
      action: null,
      actionLabel: null,
      filterCategory: 'needs-action',
      helpText: t('Install operators before recommended settings can be evaluated.'),
      subtitle: '—',
      tone: 'muted',
    };
  }

  if (recommendationDisplay.kind === 'out-of-sync') {
    const driftCount = recommendationDisplay.driftCount ?? 1;

    return buildCompoundFeatureStatusDisplay(t('Needs attention'), t('Out of sync'), {
      action: 'apply',
      actionLabel:
        driftCount === 1
          ? t('Apply recommended')
          : t('Apply {{count}} settings', { count: driftCount }),
      filterCategory: 'needs-action',
      helpText:
        driftCount === 1
          ? t('Operators are healthy, but 1 setting differs from the recommendation.')
          : t('Operators are healthy, but {{count}} settings differ from the recommendation.', {
              count: driftCount,
            }),
      tone: 'warning',
    });
  }

  if (recommendationDisplay.kind === 'needs-attention') {
    return buildCompoundFeatureStatusDisplay(t('Needs attention'), t('Could not apply'), {
      action: null,
      actionLabel: null,
      filterCategory: 'needs-action',
      helpText: t(
        'Operators are healthy, but some recommended settings could not be applied. Expand to review details.',
      ),
      tone: 'warning',
    });
  }

  if (recommendationDisplay.kind === 'applying') {
    return buildCompoundFeatureStatusDisplay(t('Needs attention'), t('Applying…'), {
      action: null,
      actionLabel: null,
      filterCategory: 'needs-action',
      helpText: t('Operators are healthy and recommended settings are being applied.'),
      tone: 'default',
    });
  }

  return buildCompoundFeatureStatusDisplay(t('Healthy'), t('In sync'), {
    action: null,
    actionLabel: null,
    filterCategory: 'up-to-date',
    helpText: t('Required operators are healthy and all recommended settings match.'),
    tone: 'success',
  });
};
