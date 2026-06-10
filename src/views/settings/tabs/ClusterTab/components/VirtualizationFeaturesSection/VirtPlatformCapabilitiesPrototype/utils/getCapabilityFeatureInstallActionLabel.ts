import { TFunction } from 'i18next';

import { CapabilityOperatorOverview } from './getCapabilityOperatorOverview';

const getSatisfiedOperatorCount = (
  overview: Pick<CapabilityOperatorOverview, 'alternativeCount' | 'installedCount'>,
): number => overview.installedCount + overview.alternativeCount;

/** True when at least one operator is installed or marked as an alternative solution. */
export const hasPartialCapabilityOperatorInstall = (
  overview: Pick<CapabilityOperatorOverview, 'alternativeCount' | 'installedCount'>,
): boolean => getSatisfiedOperatorCount(overview) > 0;

/** Inline install link beside the Installed badge in the table row. */
export const getCapabilityFeatureInlineInstallActionLabel = (
  overview: Pick<CapabilityOperatorOverview, 'alternativeCount' | 'installedCount' | 'totalCount'>,
  missingOperatorCount: number,
  t: TFunction,
): null | string => {
  if (missingOperatorCount === 0) {
    return null;
  }

  if (!hasPartialCapabilityOperatorInstall(overview)) {
    return t('Install all');
  }

  return t('Install all missing');
};

/** Kebab install action — only for partial install; fully missing rows use the inline link. */
export const getCapabilityFeatureKebabInstallActionLabel = (
  overview: Pick<CapabilityOperatorOverview, 'alternativeCount' | 'installedCount' | 'totalCount'>,
  missingOperatorCount: number,
  t: TFunction,
): null | string => {
  if (missingOperatorCount === 0 || !hasPartialCapabilityOperatorInstall(overview)) {
    return null;
  }

  return t('Install all missing');
};
