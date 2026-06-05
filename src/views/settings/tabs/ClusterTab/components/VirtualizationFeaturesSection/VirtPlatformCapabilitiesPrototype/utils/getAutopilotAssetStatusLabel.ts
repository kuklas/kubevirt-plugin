import { TFunction } from 'i18next';

import { AutopilotAssetStatus } from './autopilotAssetTypes';

/** UI labels for virt-platform-autopilot render statuses (INCLUDED, EXCLUDED, FILTERED, ERROR). */
export const getAutopilotAssetStatusLabel = (
  status: AutopilotAssetStatus,
  t: TFunction,
): string => {
  const labels: Record<AutopilotAssetStatus, string> = {
    ERROR: t('Error'),
    EXCLUDED: t('Excluded'),
    FILTERED: t('Filtered'),
    INCLUDED: t('Included'),
  };

  return labels[status];
};
