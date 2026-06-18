import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { AUTOPILOT_DISABLED_RESOURCES_ANNOTATION } from './autopilotAnnotationConstants';
import {
  AutopilotAssetRollup,
  AutopilotAssetStatus,
  ResolvedAutopilotAsset,
} from './autopilotAssetTypes';
import { CAPABILITY_ASSET_CATALOG } from './capabilityAssetCatalog';
import { MANAGED_OBJECT_DRIFT_DEMO_ASSETS } from './managedObjectAlignmentDemo';
import { CapabilityInventoryItem } from './types';

export type ResolveCapabilityAssetOptions = {
  /** Demo: treat optional conditional assets as included when the capability is healthy. */
  includeConditionalAssetsWhenHealthy?: boolean;
};

const CONDITIONAL_ASSETS = new Set([
  'metallb-operator',
  'mtv-operator',
  'netobserv-operator',
  'numa-topology',
  'pci-passthrough',
  'sandboxed-containers-operator',
]);

const resolveAssetStatus = (
  capability: CapabilityInventoryItem,
  definition: { asset: string; component: string; operatorName: VirtualizationFeatureOperators },
  assetIndex: number,
  disabledAssets: Record<string, boolean> | undefined,
  disabledOperators: Partial<Record<VirtualizationFeatureOperators, boolean>> | undefined,
  includeConditionalAssetsWhenHealthy: boolean,
): Pick<ResolvedAutopilotAsset, 'details' | 'reason' | 'status'> => {
  if (!capability.autopilotEnabled) {
    return {
      details: `${AUTOPILOT_DISABLED_RESOURCES_ANNOTATION}: ${capability.title}`,
      reason: 'Root exclusion',
      status: 'FILTERED',
    };
  }

  if (disabledOperators?.[definition.operatorName]) {
    return {
      details: `${AUTOPILOT_DISABLED_RESOURCES_ANNOTATION}: ${definition.component}/${definition.asset}`,
      reason: 'Operator opted out',
      status: 'FILTERED',
    };
  }

  if (disabledAssets?.[definition.asset]) {
    return {
      details: `${AUTOPILOT_DISABLED_RESOURCES_ANNOTATION}: ${definition.component}/${definition.asset}`,
      reason: 'Opted out',
      status: 'FILTERED',
    };
  }

  if (capability.installStatus === 'missing') {
    return {
      details: 'Operator CRD or subscription not present',
      reason: 'Conditions not met',
      status: 'EXCLUDED',
    };
  }

  if (capability.installStatus === 'installing') {
    return {
      reason: 'Install in progress',
      status: 'EXCLUDED',
    };
  }

  if (capability.installStatus === 'degraded') {
    if (assetIndex === 0) {
      return {
        details: 'Template rendering failed',
        reason: 'Template rendering error',
        status: 'ERROR',
      };
    }
    return {
      reason: 'Blocked by degraded capability',
      status: 'EXCLUDED',
    };
  }

  if (CONDITIONAL_ASSETS.has(definition.asset)) {
    if (capability.installStatus === 'healthy') {
      if (
        MANAGED_OBJECT_DRIFT_DEMO_ASSETS.has(definition.asset) ||
        includeConditionalAssetsWhenHealthy
      ) {
        return { status: 'INCLUDED' };
      }
    }

    return {
      details: 'platform.kubevirt.io/openshift: expected=true, actual=',
      reason: 'Conditions not met',
      status: 'EXCLUDED',
    };
  }

  return { status: 'INCLUDED' };
};

export const resolveCapabilityAssetStates = (
  capability: CapabilityInventoryItem,
  disabledAssets?: Record<string, boolean>,
  disabledOperators?: Partial<Record<VirtualizationFeatureOperators, boolean>>,
  options?: ResolveCapabilityAssetOptions,
): ResolvedAutopilotAsset[] => {
  const definitions = CAPABILITY_ASSET_CATALOG[capability.id] ?? [];
  const includeConditionalAssetsWhenHealthy = Boolean(options?.includeConditionalAssetsWhenHealthy);

  return definitions.map((definition, index) => ({
    ...definition,
    ...resolveAssetStatus(
      capability,
      definition,
      index,
      disabledAssets,
      disabledOperators,
      includeConditionalAssetsWhenHealthy,
    ),
  }));
};

export const getAutopilotAssetRollup = (assets: ResolvedAutopilotAsset[]): AutopilotAssetRollup =>
  assets.reduce(
    (acc, asset) => {
      acc.total += 1;
      if (asset.status === 'INCLUDED') {
        acc.included += 1;
      } else if (asset.status === 'EXCLUDED') {
        acc.excluded += 1;
      } else if (asset.status === 'FILTERED') {
        acc.filtered += 1;
      } else if (asset.status === 'ERROR') {
        acc.error += 1;
      }
      return acc;
    },
    { error: 0, excluded: 0, filtered: 0, included: 0, total: 0 },
  );

export const getWorstAutopilotAssetStatus = (
  assets: ResolvedAutopilotAsset[],
): AutopilotAssetStatus | null => {
  if (assets.length === 0) {
    return null;
  }
  const priority: AutopilotAssetStatus[] = ['ERROR', 'FILTERED', 'EXCLUDED', 'INCLUDED'];
  return priority.find((status) => assets.some((asset) => asset.status === status)) ?? null;
};
