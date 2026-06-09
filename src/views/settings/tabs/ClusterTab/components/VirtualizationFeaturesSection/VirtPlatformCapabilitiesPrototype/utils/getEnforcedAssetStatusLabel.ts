import { TFunction } from 'i18next';

import { AutopilotAssetStatus } from './autopilotAssetTypes';

/** Maintenance-framed asset status labels for the maintained-configuration layout. */
export const getEnforcedAssetStatusLabel = (status: AutopilotAssetStatus, t: TFunction): string => {
  const labels: Record<AutopilotAssetStatus, string> = {
    ERROR: t('Error'),
    EXCLUDED: t('Excluded'),
    FILTERED: t('Not managed'),
    INCLUDED: t('Applied'),
  };

  return labels[status];
};
