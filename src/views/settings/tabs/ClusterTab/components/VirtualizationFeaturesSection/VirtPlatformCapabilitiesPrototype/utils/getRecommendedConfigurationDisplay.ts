import { TFunction } from 'i18next';

import { LabelProps } from '@patternfly/react-core';
import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { ResolvedAutopilotAsset } from './autopilotAssetTypes';
import { CapabilityOperatorRow } from './getCapabilityOperatorOverview';
import {
  getManagedObjectAlignmentStatus,
  ManagedObjectAlignmentStatus,
} from './getManagedObjectAlignmentStatus';
import { getOperatorManagedAssets } from './getOperatorManagedAssets';
import { resolveCapabilityAssetStates } from './resolveCapabilityAssetStates';
import { resolveOperatorAutopilotEnabled } from './resolveOperatorAutopilotEnabled';
import { CapabilityInventoryItem } from './types';

export type RecommendedConfigurationKind =
  | 'applied'
  | 'applying'
  | 'custom-configuration'
  | 'needs-attention'
  | 'not-applicable'
  | 'out-of-sync';

export type RecommendedConfigurationCounts = {
  appliedCount: number;
  outOfSyncCount: number;
  totalCount: number;
};

export type RecommendedConfigurationDisplay = {
  appliedCount: number;
  color?: LabelProps['color'];
  helpText?: string;
  kind: RecommendedConfigurationKind;
  label: string;
  outOfSyncCount: number;
  totalCount: number;
};

export const RECOMMENDED_CONFIGURATION_SORT_RANK: Record<RecommendedConfigurationKind, number> = {
  applied: 4,
  applying: 2,
  'custom-configuration': 5,
  'needs-attention': 1,
  'not-applicable': 0,
  'out-of-sync': 3,
};

const countAssetAlignment = (
  assets: ResolvedAutopilotAsset[],
  capability: CapabilityInventoryItem,
  disabledAssets: Record<string, boolean> | undefined,
  disabledOperators: Partial<Record<VirtualizationFeatureOperators, boolean>> | undefined,
  alignedManagedObjects: Record<string, boolean> | undefined,
): RecommendedConfigurationCounts => {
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

const countOperatorAlignment = (
  capability: CapabilityInventoryItem,
  operatorRows: CapabilityOperatorRow[],
  disabledAssets: Record<string, boolean> | undefined,
  disabledOperators: Partial<Record<VirtualizationFeatureOperators, boolean>> | undefined,
  alignedManagedObjects: Record<string, boolean> | undefined,
): RecommendedConfigurationCounts => {
  let appliedCount = 0;
  let outOfSyncCount = 0;

  operatorRows.forEach((row) => {
    if (row.status !== 'healthy') {
      return;
    }

    if (!capability.autopilotEnabled) {
      return;
    }

    const operatorAutopilotEnabled = resolveOperatorAutopilotEnabled(
      capability,
      row.operatorName,
      disabledOperators,
    );

    if (!operatorAutopilotEnabled) {
      return;
    }

    const assets = getOperatorManagedAssets(
      capability,
      row.operatorName,
      disabledAssets,
      disabledOperators,
    );
    const assetCounts = countAssetAlignment(
      assets,
      capability,
      disabledAssets,
      disabledOperators,
      alignedManagedObjects,
    );

    if (assetCounts.totalCount === 0) {
      return;
    }

    if (assetCounts.outOfSyncCount > 0) {
      outOfSyncCount += 1;
    } else {
      appliedCount += 1;
    }
  });

  return {
    appliedCount,
    outOfSyncCount,
    totalCount: appliedCount + outOfSyncCount,
  };
};

const buildRecommendedConfigurationDisplay = (
  counts: RecommendedConfigurationCounts,
  t: TFunction,
  scope: 'feature-operators' | 'operator-settings' | 'setting',
): RecommendedConfigurationDisplay => {
  const { appliedCount, outOfSyncCount, totalCount } = counts;

  if (totalCount === 0) {
    return {
      appliedCount,
      kind: 'not-applicable',
      label: '—',
      outOfSyncCount,
      totalCount,
    };
  }

  if (outOfSyncCount > 0) {
    const label =
      scope === 'setting' || totalCount === 1
        ? t('Out of sync')
        : t('Out of sync ({{outOfSync}}/{{total}})', {
            outOfSync: outOfSyncCount,
            total: totalCount,
          });

    return {
      appliedCount,
      color: 'orange',
      helpText:
        scope === 'feature-operators'
          ? t(
              'One or more operators have settings that differ from the recommendation. Expand to review and apply recommendations.',
            )
          : t(
              'One or more settings differ from the recommendation. Expand to review and apply recommendations.',
            ),
      kind: 'out-of-sync',
      label,
      outOfSyncCount,
      totalCount,
    };
  }

  const label =
    scope === 'setting' || totalCount === 1
      ? t('Applied')
      : t('Applied ({{applied}}/{{total}})', { applied: appliedCount, total: totalCount });

  return {
    appliedCount,
    color: 'green',
    helpText:
      scope === 'feature-operators'
        ? t('Recommended settings are applied for all operators on this feature.')
        : t('All recommended settings for this operator are applied.'),
    kind: 'applied',
    label,
    outOfSyncCount,
    totalCount,
  };
};

export const getCapabilityRecommendedConfigurationDisplay = (
  capability: CapabilityInventoryItem,
  operatorRows: CapabilityOperatorRow[],
  disabledAssets: Record<string, boolean> | undefined,
  disabledOperators: Partial<Record<VirtualizationFeatureOperators, boolean>> | undefined,
  alignedManagedObjects: Record<string, boolean> | undefined,
  t: TFunction,
): RecommendedConfigurationDisplay => {
  const { autopilotEnabled, installStatus } = capability;

  if (
    installStatus === 'missing' ||
    installStatus === 'degraded' ||
    installStatus === 'installing'
  ) {
    return {
      appliedCount: 0,
      kind: 'not-applicable',
      label: '—',
      outOfSyncCount: 0,
      totalCount: 0,
    };
  }

  if (!autopilotEnabled) {
    return {
      appliedCount: 0,
      kind: 'not-applicable',
      label: '—',
      outOfSyncCount: 0,
      totalCount: 0,
    };
  }

  const counts = countOperatorAlignment(
    capability,
    operatorRows,
    disabledAssets,
    disabledOperators,
    alignedManagedObjects,
  );

  return buildRecommendedConfigurationDisplay(counts, t, 'feature-operators');
};

export const getOperatorRecommendedConfigurationDisplay = (
  capability: CapabilityInventoryItem,
  operatorInstallStatus: CapabilityInventoryItem['installStatus'],
  assets: ResolvedAutopilotAsset[],
  disabledAssets: Record<string, boolean> | undefined,
  disabledOperators: Partial<Record<VirtualizationFeatureOperators, boolean>> | undefined,
  alignedManagedObjects: Record<string, boolean> | undefined,
  t: TFunction,
): RecommendedConfigurationDisplay => {
  if (
    operatorInstallStatus === 'missing' ||
    operatorInstallStatus === 'degraded' ||
    operatorInstallStatus === 'installing'
  ) {
    return {
      appliedCount: 0,
      kind: 'not-applicable',
      label: '—',
      outOfSyncCount: 0,
      totalCount: 0,
    };
  }

  if (!capability.autopilotEnabled) {
    return {
      appliedCount: 0,
      kind: 'not-applicable',
      label: '—',
      outOfSyncCount: 0,
      totalCount: 0,
    };
  }

  const counts = countAssetAlignment(
    assets,
    capability,
    disabledAssets,
    disabledOperators,
    alignedManagedObjects,
  );

  return buildRecommendedConfigurationDisplay(counts, t, 'operator-settings');
};

export const getSettingRecommendedConfigurationDisplay = (
  alignmentStatus: ManagedObjectAlignmentStatus | null,
  t: TFunction,
): RecommendedConfigurationDisplay => {
  if (!alignmentStatus) {
    return {
      appliedCount: 0,
      kind: 'not-applicable',
      label: '—',
      outOfSyncCount: 0,
      totalCount: 0,
    };
  }

  if (alignmentStatus === 'drifted') {
    return {
      appliedCount: 0,
      color: 'orange',
      helpText: t(
        'This setting differs from the recommendation. It may have been changed in the cluster or outside OpenShift Virtualization.',
      ),
      kind: 'out-of-sync',
      label: t('Out of sync'),
      outOfSyncCount: 1,
      totalCount: 1,
    };
  }

  return {
    appliedCount: 1,
    color: 'green',
    helpText: t('This setting matches the recommendation for this feature.'),
    kind: 'applied',
    label: t('Applied'),
    outOfSyncCount: 0,
    totalCount: 1,
  };
};

export const getCapabilityRecommendedConfigurationFromAssets = (
  capability: CapabilityInventoryItem,
  disabledAssets: Record<string, boolean> | undefined,
  disabledOperators: Partial<Record<VirtualizationFeatureOperators, boolean>> | undefined,
  alignedManagedObjects: Record<string, boolean> | undefined,
  t: TFunction,
): RecommendedConfigurationDisplay => {
  const assets = resolveCapabilityAssetStates(capability, disabledAssets, disabledOperators);
  const counts = countAssetAlignment(
    assets,
    capability,
    disabledAssets,
    disabledOperators,
    alignedManagedObjects,
  );

  return buildRecommendedConfigurationDisplay(counts, t, 'operator-settings');
};
