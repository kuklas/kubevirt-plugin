import { TFunction } from 'i18next';

import { ResolvedAutopilotAsset } from './autopilotAssetTypes';

export type AutopilotAssetUserContext = {
  detail?: string;
  summary: string;
};

/** Plain-language copy for asset status (maps virt-platform-autopilot render reasons). */
export const getAutopilotAssetUserContext = (
  asset: ResolvedAutopilotAsset,
  t: TFunction,
): AutopilotAssetUserContext => {
  switch (asset.status) {
    case 'INCLUDED':
      return {
        summary: t('Autopilot installs and keeps this resource in sync.'),
      };
    case 'FILTERED':
      return {
        detail: asset.details,
        summary: t(
          'You opted out or blocked this resource. Autopilot will not reconcile it until the exclusion is removed on HyperConverged.',
        ),
      };
    case 'EXCLUDED':
      if (asset.reason === 'Install in progress') {
        return {
          summary: t('Waiting for operators to finish installing.'),
        };
      }
      return {
        detail: asset.details,
        summary: t(
          'Waiting for prerequisites (for example operators, cluster conditions, or hardware).',
        ),
      };
    case 'ERROR':
      return {
        detail: asset.details,
        summary: t(
          'Autopilot could not render or apply this asset. Check the operator health and ClusterServiceVersion below.',
        ),
      };
    default:
      return { summary: asset.reason ?? '' };
  }
};
