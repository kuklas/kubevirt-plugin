import { TFunction } from 'i18next';

import { CapabilityOperatorOverview } from './getCapabilityOperatorOverview';

export const getCapabilityFeatureInstalledText = (
  overview: CapabilityOperatorOverview,
  t: TFunction,
): string => {
  const installed = overview.installedCount + overview.alternativeCount;
  const { totalCount } = overview;

  if (overview.failedCount > 0) {
    return t('Failed ({{installed}}/{{total}})', { installed, total: totalCount });
  }

  if (overview.installingCount > 0) {
    return t('Installing ({{installed}}/{{total}})', { installed, total: totalCount });
  }

  if (installed === 0) {
    return t('Not installed ({{installed}}/{{total}})', { installed, total: totalCount });
  }

  return t('Installed ({{installed}}/{{total}})', { installed, total: totalCount });
};
