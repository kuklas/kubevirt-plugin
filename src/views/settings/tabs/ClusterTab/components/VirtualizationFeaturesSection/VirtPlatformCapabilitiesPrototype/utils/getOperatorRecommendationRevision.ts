import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { CAPABILITY_ASSET_CATALOG } from './capabilityAssetCatalog';
import { CapabilityId } from './capabilityIds';

/** Stable fingerprint of the recommended settings template for one operator in a feature. */
export const getOperatorRecommendationRevision = (
  capabilityId: CapabilityId,
  operatorName: VirtualizationFeatureOperators,
): string => {
  const recommendedAssets = (CAPABILITY_ASSET_CATALOG[capabilityId] ?? [])
    .filter((definition) => definition.operatorName === operatorName)
    .map((asset) => `${asset.asset}@${asset.path}`)
    .sort();

  if (recommendedAssets.length === 0) {
    return `${capabilityId}:${operatorName}:none`;
  }

  return `${capabilityId}:${operatorName}:${recommendedAssets.join('|')}`;
};
