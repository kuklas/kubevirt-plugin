import { ResolvedAutopilotAsset } from './autopilotAssetTypes';

export const getFeatureRecommendedSettingsAssets = (
  assets: ResolvedAutopilotAsset[],
): ResolvedAutopilotAsset[] =>
  assets.filter((asset) => asset.status === 'INCLUDED' || asset.status === 'ERROR');
