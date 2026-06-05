import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { ResolvedAutopilotAsset } from './autopilotAssetTypes';
import { resolveCapabilityAssetStates } from './resolveCapabilityAssetStates';
import { CapabilityInventoryItem } from './types';

export const getOperatorManagedAssets = (
  capability: CapabilityInventoryItem,
  operatorName: VirtualizationFeatureOperators,
  disabledAssets?: Record<string, boolean>,
  disabledOperators?: Partial<Record<VirtualizationFeatureOperators, boolean>>,
): ResolvedAutopilotAsset[] =>
  resolveCapabilityAssetStates(capability, disabledAssets, disabledOperators).filter(
    (asset) => asset.operatorName === operatorName,
  );
