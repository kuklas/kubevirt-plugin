import { TFunction } from 'i18next';

import { CapabilityOperatorOverview } from './getCapabilityOperatorOverview';
import { EcosystemStatusDisplay } from './getOperatorEcosystemStatusDisplay';
import { CapabilityInventoryItem } from './types';

/** Rollup operator install phase for a feature row — aligned with Ecosystem installed operators. */
export const getFeatureEcosystemStatusDisplay = (
  capability: CapabilityInventoryItem,
  operatorOverview: CapabilityOperatorOverview,
  missingOperatorCount: number,
  t: TFunction,
): EcosystemStatusDisplay => {
  if (operatorOverview.failedCount > 0 || capability.installStatus === 'degraded') {
    return {
      helpText: t(
        'One or more operators failed or are degraded. Expand the feature to review operator status.',
      ),
      label: t('Failed'),
      variant: 'danger',
    };
  }

  if (operatorOverview.installingCount > 0 || capability.installStatus === 'installing') {
    return {
      helpText: t('One or more operators are still installing.'),
      label: t('Installing'),
      variant: 'info',
    };
  }

  if (missingOperatorCount > 0) {
    return {
      helpText: t('Install required operators before this feature is ready.'),
      label: t('Not installed'),
      variant: 'warning',
    };
  }

  const usesAlternativeSolutions =
    operatorOverview.alternativeCount > 0 &&
    operatorOverview.alternativeCount === operatorOverview.totalCount;

  return {
    helpText: usesAlternativeSolutions
      ? t('All required operators are satisfied by alternative solutions.')
      : t('All required operators are installed successfully.'),
    label: t('Succeeded'),
    variant: 'success',
  };
};
