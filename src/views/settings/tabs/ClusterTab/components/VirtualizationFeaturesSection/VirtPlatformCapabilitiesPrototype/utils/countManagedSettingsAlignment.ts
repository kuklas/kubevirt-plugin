import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { ResolvedAutopilotAsset } from './autopilotAssetTypes';
import { getManagedObjectAlignmentStatus } from './getManagedObjectAlignmentStatus';
import { resolveOperatorAutopilotEnabled } from './resolveOperatorAutopilotEnabled';
import { CapabilityInventoryItem } from './types';

export type ManagedSettingsAlignmentCounts = {
  appliedCount: number;
  outOfSyncCount: number;
  totalCount: number;
};

export const countManagedSettingsAlignment = (
  assets: ResolvedAutopilotAsset[],
  capability: CapabilityInventoryItem,
  disabledAssets: Record<string, boolean> | undefined,
  disabledOperators: Partial<Record<VirtualizationFeatureOperators, boolean>> | undefined,
  alignedManagedObjects: Record<string, boolean> | undefined,
): ManagedSettingsAlignmentCounts => {
  let appliedCount = 0;
  let outOfSyncCount = 0;

  assets.forEach((asset) => {
    const operatorAutopilotEnabled = resolveOperatorAutopilotEnabled(
      capability,
      asset.operatorName,
      disabledOperators,
    );
    const status = getManagedObjectAlignmentStatus(
      asset,
      capability.autopilotEnabled,
      operatorAutopilotEnabled,
      disabledAssets,
      alignedManagedObjects,
    );

    if (status === 'aligned') {
      appliedCount += 1;
    } else if (status === 'drifted') {
      outOfSyncCount += 1;
    }
  });

  return {
    appliedCount,
    outOfSyncCount,
    totalCount: appliedCount + outOfSyncCount,
  };
};
