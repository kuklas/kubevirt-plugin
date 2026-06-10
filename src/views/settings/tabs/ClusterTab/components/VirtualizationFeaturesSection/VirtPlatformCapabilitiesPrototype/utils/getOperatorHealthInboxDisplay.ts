import { TFunction } from 'i18next';

import { CapabilityOperatorRow } from './getCapabilityOperatorOverview';
import { RecommendationStatusDisplay } from './getRecommendationStatusDisplay';

export type OperatorHealthAction = 'apply' | 'install';

export type OperatorHealthInboxDisplay = {
  action: null | OperatorHealthAction;
  actionLabel: null | string;
  showLifecycleStatus: boolean;
  subtitle: string;
};

export const getOperatorHealthInboxDisplay = (
  operatorRow: CapabilityOperatorRow,
  recommendationDisplay: RecommendationStatusDisplay,
  t: TFunction,
): OperatorHealthInboxDisplay => {
  if (operatorRow.usingAlternativeSolution) {
    return {
      action: null,
      actionLabel: null,
      showLifecycleStatus: false,
      subtitle: t('Using alternative solution'),
    };
  }

  if (operatorRow.status === 'missing') {
    return {
      action: 'install',
      actionLabel: t('Install'),
      showLifecycleStatus: false,
      subtitle: t('Not installed'),
    };
  }

  if (operatorRow.status === 'degraded') {
    return {
      action: null,
      actionLabel: null,
      showLifecycleStatus: true,
      subtitle: t('Operator failed'),
    };
  }

  if (operatorRow.status === 'installing') {
    return {
      action: null,
      actionLabel: null,
      showLifecycleStatus: true,
      subtitle: t('Installing…'),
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
      showLifecycleStatus: true,
      subtitle:
        driftCount === 1
          ? t('1 setting differs from the recommendation')
          : t('{{count}} settings differ from the recommendation', { count: driftCount }),
    };
  }

  if (recommendationDisplay.kind === 'needs-attention') {
    return {
      action: null,
      actionLabel: null,
      showLifecycleStatus: true,
      subtitle: t('Some settings could not be applied'),
    };
  }

  if (recommendationDisplay.kind === 'applying') {
    return {
      action: null,
      actionLabel: null,
      showLifecycleStatus: true,
      subtitle: t('Applying recommendations…'),
    };
  }

  return {
    action: null,
    actionLabel: null,
    showLifecycleStatus: false,
    subtitle: t('Up to date'),
  };
};
