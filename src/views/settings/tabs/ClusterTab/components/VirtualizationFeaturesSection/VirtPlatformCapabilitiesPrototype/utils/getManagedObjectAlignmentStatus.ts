import { TFunction } from 'i18next';

import { ResolvedAutopilotAsset } from './autopilotAssetTypes';
import { isAutopilotManagingAsset } from './getAutopilotAssetConfigViewState';
import { MANAGED_OBJECT_DRIFT_DEMO_ASSETS } from './managedObjectAlignmentDemo';

export type ManagedObjectAlignmentStatus = 'aligned' | 'drifted';

export const getManagedObjectAlignmentStatus = (
  asset: ResolvedAutopilotAsset,
  capabilityAutopilotEnabled: boolean,
  operatorAutopilotEnabled: boolean,
  disabledAssets: Record<string, boolean> | undefined,
  alignedManagedObjects?: Record<string, boolean>,
): ManagedObjectAlignmentStatus | null => {
  if (asset.status !== 'INCLUDED') {
    return null;
  }

  if (
    !isAutopilotManagingAsset(
      asset,
      capabilityAutopilotEnabled,
      operatorAutopilotEnabled,
      disabledAssets,
    )
  ) {
    return null;
  }

  if (alignedManagedObjects?.[asset.asset]) {
    return 'aligned';
  }

  return MANAGED_OBJECT_DRIFT_DEMO_ASSETS.has(asset.asset) ? 'drifted' : 'aligned';
};

export const getManagedObjectAlignmentStatusLabel = (
  status: ManagedObjectAlignmentStatus,
  t: TFunction,
): string => (status === 'aligned' ? t('Applied') : t('Out of sync'));
