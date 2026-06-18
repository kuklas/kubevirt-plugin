import { CAPABILITY_ASSET_CATALOG } from './capabilityAssetCatalog';
import { CapabilityInventoryItem } from './types';

/** Stable fingerprint of the recommended settings template for a feature. */
export const getFeatureRecommendationRevision = (capability: CapabilityInventoryItem): string => {
  const definitions = CAPABILITY_ASSET_CATALOG[capability.id] ?? [];
  const recommendedAssets = definitions.map((asset) => `${asset.asset}@${asset.path}`).sort();

  if (recommendedAssets.length === 0) {
    return `${capability.id}:none`;
  }

  return `${capability.id}:${recommendedAssets.join('|')}`;
};
