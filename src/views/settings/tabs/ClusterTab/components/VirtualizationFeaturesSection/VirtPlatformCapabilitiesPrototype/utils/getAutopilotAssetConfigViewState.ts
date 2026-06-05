import { ResolvedAutopilotAsset } from './autopilotAssetTypes';

export type AutopilotAssetConfigViewState = 'applied' | 'compare' | 'unavailable';

export const isAutopilotManagingAsset = (
  asset: ResolvedAutopilotAsset,
  capabilityAutopilotEnabled: boolean,
  operatorAutopilotEnabled: boolean,
  disabledAssets: Record<string, boolean> | undefined,
): boolean =>
  capabilityAutopilotEnabled && operatorAutopilotEnabled && !disabledAssets?.[asset.asset];

export const getAutopilotAssetConfigViewState = (
  asset: ResolvedAutopilotAsset,
  capabilityAutopilotEnabled: boolean,
  operatorAutopilotEnabled: boolean,
  disabledAssets: Record<string, boolean> | undefined,
): AutopilotAssetConfigViewState => {
  if (
    isAutopilotManagingAsset(
      asset,
      capabilityAutopilotEnabled,
      operatorAutopilotEnabled,
      disabledAssets,
    ) &&
    asset.status === 'INCLUDED'
  ) {
    return 'applied';
  }

  return 'compare';
};
