import { TFunction } from 'i18next';

/** Toolbar label for the recommended bundle install action. */
export const getBundleInstallButtonLabel = (
  t: TFunction,
  installedCount: number,
  totalCount: number,
  usesInstallAllMissingLabel: boolean,
): string | undefined => {
  if (!usesInstallAllMissingLabel) {
    return undefined;
  }

  if (totalCount > 0 && installedCount >= totalCount) {
    return t('Bundle installed');
  }

  if (installedCount === 0) {
    return t('Install bundle');
  }

  return t('Install all missing');
};
