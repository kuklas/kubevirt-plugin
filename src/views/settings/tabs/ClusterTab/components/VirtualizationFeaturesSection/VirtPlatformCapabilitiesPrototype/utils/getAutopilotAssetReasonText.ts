import { TFunction } from 'i18next';

import { ResolvedAutopilotAsset } from './autopilotAssetTypes';
import { getAutopilotAssetUserContext } from './getAutopilotAssetUserContext';

/** Reason text for managed asset details and the configuration modal. */
export const getAutopilotAssetReasonText = (
  asset: ResolvedAutopilotAsset,
  t: TFunction,
): string => {
  if (asset.reason) {
    return asset.details ? `${asset.reason} — ${asset.details}` : asset.reason;
  }

  if (asset.status === 'INCLUDED') {
    return t('Included by autopilot');
  }

  return getAutopilotAssetUserContext(asset, t).summary;
};
