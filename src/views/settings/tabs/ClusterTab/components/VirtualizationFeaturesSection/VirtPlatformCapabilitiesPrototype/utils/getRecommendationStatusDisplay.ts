import { TFunction } from 'i18next';

import { LabelProps } from '@patternfly/react-core';
import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { ResolvedAutopilotAsset } from './autopilotAssetTypes';
import { getManagedObjectAlignmentStatus } from './getManagedObjectAlignmentStatus';
import {
  getAutopilotAssetRollup,
  resolveCapabilityAssetStates,
} from './resolveCapabilityAssetStates';
import { resolveOperatorAutopilotEnabled } from './resolveOperatorAutopilotEnabled';
import { CapabilityInventoryItem } from './types';

export type RecommendationStatusKind =
  | 'applied'
  | 'applying'
  | 'needs-attention'
  | 'not-applicable'
  | 'out-of-sync';

export type RecommendationStatusDisplay = {
  color?: LabelProps['color'];
  driftCount?: number;
  helpText?: string;
  kind: RecommendationStatusKind;
  label: string;
};

export const getDriftedManagedAssets = (
  assets: ResolvedAutopilotAsset[],
  capability: CapabilityInventoryItem,
  disabledAssets: Record<string, boolean> | undefined,
  disabledOperators: Partial<Record<VirtualizationFeatureOperators, boolean>> | undefined,
  alignedManagedObjects: Record<string, boolean> | undefined,
): ResolvedAutopilotAsset[] =>
  assets.filter((asset) => {
    const operatorAutopilotEnabled = resolveOperatorAutopilotEnabled(
      capability,
      asset.operatorName,
      disabledOperators,
    );

    return (
      getManagedObjectAlignmentStatus(
        asset,
        capability.autopilotEnabled,
        operatorAutopilotEnabled,
        disabledAssets,
        alignedManagedObjects,
      ) === 'drifted'
    );
  });

const countDriftedAssets = (
  assets: ResolvedAutopilotAsset[],
  capability: CapabilityInventoryItem,
  disabledAssets: Record<string, boolean> | undefined,
  disabledOperators: Partial<Record<VirtualizationFeatureOperators, boolean>> | undefined,
  alignedManagedObjects: Record<string, boolean> | undefined,
): number =>
  getDriftedManagedAssets(
    assets,
    capability,
    disabledAssets,
    disabledOperators,
    alignedManagedObjects,
  ).length;

export const getRecommendationStatusFromContext = (
  capability: CapabilityInventoryItem,
  assets: ResolvedAutopilotAsset[],
  disabledAssets: Record<string, boolean> | undefined,
  disabledOperators: Partial<Record<VirtualizationFeatureOperators, boolean>> | undefined,
  alignedManagedObjects: Record<string, boolean> | undefined,
  t: TFunction,
): RecommendationStatusDisplay => {
  const { autopilotEnabled, installStatus } = capability;

  if (installStatus === 'missing') {
    return { kind: 'not-applicable', label: '—' };
  }

  const rollup = getAutopilotAssetRollup(assets);

  if (installStatus === 'degraded' || rollup.error > 0) {
    return {
      color: 'red',
      helpText: t('One or more operators failed or recommended settings could not be applied.'),
      kind: 'needs-attention',
      label: t('Needs attention'),
    };
  }

  if (installStatus === 'installing') {
    return {
      color: 'blue',
      helpText: t('Recommended settings are applied when installation completes.'),
      kind: 'applying',
      label: t('Applying recommendations…'),
    };
  }

  if (!autopilotEnabled) {
    return { kind: 'not-applicable', label: '—' };
  }

  const driftCount = countDriftedAssets(
    assets,
    capability,
    disabledAssets,
    disabledOperators,
    alignedManagedObjects,
  );

  if (driftCount > 0) {
    return {
      color: 'orange',
      driftCount,
      helpText: t(
        'One or more recommended settings differ from what is on the cluster. Expand to review and apply recommendations.',
      ),
      kind: 'out-of-sync',
      label:
        driftCount === 1 ? t('Out of sync') : t('Out of sync ({{count}})', { count: driftCount }),
    };
  }

  if (rollup.excluded > 0 || rollup.filtered > 0) {
    return {
      color: 'orange',
      helpText: t('Some recommended settings are not applied yet.'),
      kind: 'needs-attention',
      label: t('Needs attention'),
    };
  }

  return {
    color: 'green',
    helpText: t('All recommended settings for this feature are applied and up to date.'),
    kind: 'applied',
    label: t('Recommendations applied'),
  };
};

export const getCapabilityRecommendationStatus = (
  capability: CapabilityInventoryItem,
  disabledAssets: Record<string, boolean> | undefined,
  disabledOperators: Partial<Record<VirtualizationFeatureOperators, boolean>> | undefined,
  alignedManagedObjects: Record<string, boolean> | undefined,
  t: TFunction,
): RecommendationStatusDisplay => {
  const assets = resolveCapabilityAssetStates(capability, disabledAssets, disabledOperators);

  return getRecommendationStatusFromContext(
    capability,
    assets,
    disabledAssets,
    disabledOperators,
    alignedManagedObjects,
    t,
  );
};

export const getOperatorRecommendationStatus = (
  capability: CapabilityInventoryItem,
  _operatorName: VirtualizationFeatureOperators,
  operatorInstallStatus: CapabilityInventoryItem['installStatus'],
  assets: ResolvedAutopilotAsset[],
  disabledAssets: Record<string, boolean> | undefined,
  disabledOperators: Partial<Record<VirtualizationFeatureOperators, boolean>> | undefined,
  alignedManagedObjects: Record<string, boolean> | undefined,
  t: TFunction,
): RecommendationStatusDisplay => {
  const capabilityForOperator: CapabilityInventoryItem = {
    ...capability,
    installStatus: operatorInstallStatus,
  };

  return getRecommendationStatusFromContext(
    capabilityForOperator,
    assets,
    disabledAssets,
    disabledOperators,
    alignedManagedObjects,
    t,
  );
};

export const RECOMMENDATION_STATUS_SORT_RANK: Record<RecommendationStatusKind, number> = {
  applied: 4,
  applying: 2,
  'needs-attention': 1,
  'not-applicable': 0,
  'out-of-sync': 3,
};
