import { TFunction } from 'i18next';

import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { countManagedSettingsAlignment } from './countManagedSettingsAlignment';
import {
  getDriftedManagedAssets,
  getRecommendationStatusFromContext,
} from './getRecommendationStatusDisplay';
import {
  RecommendedConfigurationDisplay,
  RecommendedConfigurationKind,
} from './getRecommendedConfigurationDisplay';
import {
  ResolveCapabilityAssetOptions,
  resolveCapabilityAssetStates,
} from './resolveCapabilityAssetStates';
import { CapabilityInventoryItem } from './types';

export const RECOMMENDED_SETTINGS_SORT_RANK: Record<RecommendedConfigurationKind, number> = {
  applied: 4,
  applying: 2,
  'custom-configuration': 5,
  'needs-attention': 1,
  'not-applicable': 0,
  'out-of-sync': 3,
};

const hasManagementOptOuts = (
  disabledAssets: Record<string, boolean> | undefined,
  disabledOperators: Partial<Record<VirtualizationFeatureOperators, boolean>> | undefined,
): boolean =>
  Boolean(
    Object.values(disabledAssets ?? {}).some(Boolean) ||
      Object.values(disabledOperators ?? {}).some(Boolean),
  );

/** Settings-only status for the feature row — independent of operator health. */
export const getFeatureRecommendedSettingsDisplay = (
  capability: CapabilityInventoryItem,
  disabledAssets: Record<string, boolean> | undefined,
  disabledOperators: Partial<Record<VirtualizationFeatureOperators, boolean>> | undefined,
  alignedManagedObjects: Record<string, boolean> | undefined,
  t: TFunction,
  assetOptions?: ResolveCapabilityAssetOptions,
): RecommendedConfigurationDisplay => {
  if (!capability.autopilotEnabled) {
    return {
      appliedCount: 0,
      color: 'green',
      helpText: t(
        'You chose not to apply recommended settings for this feature. Drift from the recommendation is expected.',
      ),
      kind: 'custom-configuration',
      label: t('Custom configuration'),
      outOfSyncCount: 0,
      totalCount: 0,
    };
  }

  if (capability.installStatus === 'missing') {
    return {
      appliedCount: 0,
      kind: 'not-applicable',
      label: '—',
      outOfSyncCount: 0,
      totalCount: 0,
    };
  }

  const assets = resolveCapabilityAssetStates(
    capability,
    disabledAssets,
    disabledOperators,
    assetOptions,
  );
  const recommendation = getRecommendationStatusFromContext(
    capability,
    assets,
    disabledAssets,
    disabledOperators,
    alignedManagedObjects,
    t,
  );

  if (capability.installStatus === 'installing' || recommendation.kind === 'applying') {
    return {
      appliedCount: 0,
      color: 'blue',
      helpText: t('Recommended settings are applied when installation completes.'),
      kind: 'applying',
      label: t('Applying…'),
      outOfSyncCount: 0,
      totalCount: 0,
    };
  }

  const counts = countManagedSettingsAlignment(
    assets,
    capability,
    disabledAssets,
    disabledOperators,
    alignedManagedObjects,
  );

  if (recommendation.kind === 'needs-attention') {
    return {
      appliedCount: counts.appliedCount,
      color: 'orange',
      helpText: t('Some recommended settings could not be applied. Review settings for details.'),
      kind: 'needs-attention',
      label: t('Could not apply'),
      outOfSyncCount: counts.outOfSyncCount,
      totalCount: counts.totalCount,
    };
  }

  if (counts.totalCount === 0) {
    if (hasManagementOptOuts(disabledAssets, disabledOperators)) {
      return {
        appliedCount: 0,
        color: 'green',
        helpText: t(
          'Recommended settings are not managed for this feature. Custom configuration is expected.',
        ),
        kind: 'custom-configuration',
        label: t('Custom configuration'),
        outOfSyncCount: 0,
        totalCount: 0,
      };
    }

    return {
      appliedCount: 0,
      kind: 'not-applicable',
      label: '—',
      outOfSyncCount: 0,
      totalCount: 0,
    };
  }

  if (counts.outOfSyncCount > 0) {
    const label =
      counts.totalCount === 1
        ? t('Out of sync')
        : t('Out of sync ({{outOfSync}}/{{total}})', {
            outOfSync: counts.outOfSyncCount,
            total: counts.totalCount,
          });

    return {
      appliedCount: counts.appliedCount,
      color: 'orange',
      helpText:
        counts.outOfSyncCount === 1
          ? t('1 setting differs from the recommendation. Apply recommended to realign.')
          : t('{{count}} settings differ from the recommendation. Apply recommended to realign.', {
              count: counts.outOfSyncCount,
            }),
      kind: 'out-of-sync',
      label,
      outOfSyncCount: counts.outOfSyncCount,
      totalCount: counts.totalCount,
    };
  }

  const label =
    counts.totalCount === 1
      ? t('In sync')
      : t('In sync ({{applied}}/{{total}})', {
          applied: counts.appliedCount,
          total: counts.totalCount,
        });

  return {
    appliedCount: counts.appliedCount,
    color: 'green',
    helpText: t('All managed recommended settings match the recommendation.'),
    kind: 'applied',
    label,
    outOfSyncCount: 0,
    totalCount: counts.totalCount,
  };
};

export const shouldShowFeatureRecommendedSettingsLink = (
  display: RecommendedConfigurationDisplay,
): boolean =>
  display.kind === 'out-of-sync' ||
  display.kind === 'needs-attention' ||
  display.kind === 'applying';

export const getDriftedAssetsForFeature = (
  capability: CapabilityInventoryItem,
  disabledAssets: Record<string, boolean> | undefined,
  disabledOperators: Partial<Record<VirtualizationFeatureOperators, boolean>> | undefined,
  alignedManagedObjects: Record<string, boolean> | undefined,
) => {
  const assets = resolveCapabilityAssetStates(capability, disabledAssets, disabledOperators);

  return getDriftedManagedAssets(
    assets,
    capability,
    disabledAssets,
    disabledOperators,
    alignedManagedObjects,
  );
};
