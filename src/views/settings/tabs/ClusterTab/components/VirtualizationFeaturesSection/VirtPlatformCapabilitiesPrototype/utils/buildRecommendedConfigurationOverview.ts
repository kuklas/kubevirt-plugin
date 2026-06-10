import { TFunction } from 'i18next';

import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';
import { OperatorDetailsMap } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/types';

import { getCapabilityOperatorRows } from './getCapabilityOperatorOverview';
import { getManagedAssetDisplayLabel } from './getManagedAssetDisplayLabel';
import { getManagedObjectAlignmentStatus } from './getManagedObjectAlignmentStatus';
import { getOperatorCatalogLabel } from './getOperatorCatalogLabel';
import { getOperatorManagedAssets } from './getOperatorManagedAssets';
import {
  buildInventoryNavigationSearchQuery,
  InventoryOverviewNavigationItem,
} from './inventoryNavigation';
import { resolveOperatorAutopilotEnabled } from './resolveOperatorAutopilotEnabled';
import { CapabilityId, CapabilityInventoryItem } from './types';

export type RecommendedConfigurationOverviewItem = {
  assetId: string;
  assetLabel: string;
  capabilityId: CapabilityId;
  capabilityTitle: string;
  operatorLabel: string;
  operatorName: VirtualizationFeatureOperators;
};

export type RecommendedConfigurationOverview = {
  appliedCount: number;
  outOfSyncCount: number;
  outOfSyncItems: RecommendedConfigurationOverviewItem[];
  totalCount: number;
};

export const buildRecommendedConfigurationOverview = (
  items: CapabilityInventoryItem[],
  operatorDetailsMap: OperatorDetailsMap | undefined,
  isLiveScenario: boolean,
  disabledAssetsById: Partial<Record<CapabilityId, Record<string, boolean>>>,
  disabledOperatorsById: Partial<
    Record<CapabilityId, Partial<Record<VirtualizationFeatureOperators, boolean>>>
  >,
  alignedManagedObjectsById: Partial<Record<CapabilityId, Record<string, boolean>>>,
  t: TFunction,
): RecommendedConfigurationOverview => {
  let appliedCount = 0;
  let outOfSyncCount = 0;
  const outOfSyncItems: RecommendedConfigurationOverviewItem[] = [];

  items.forEach((capability) => {
    if (!capability.autopilotEnabled || capability.installStatus !== 'healthy') {
      return;
    }

    const disabledAssets = disabledAssetsById[capability.id];
    const disabledOperators = disabledOperatorsById[capability.id];
    const alignedManagedObjects = alignedManagedObjectsById[capability.id];
    const operatorRows = getCapabilityOperatorRows(
      capability,
      operatorDetailsMap,
      isLiveScenario,
      t,
    );

    operatorRows.forEach((operatorRow) => {
      if (operatorRow.status !== 'healthy') {
        return;
      }

      const operatorAutopilotEnabled = resolveOperatorAutopilotEnabled(
        capability,
        operatorRow.operatorName,
        disabledOperators,
      );

      if (!operatorAutopilotEnabled) {
        return;
      }

      const assets = getOperatorManagedAssets(
        capability,
        operatorRow.operatorName,
        disabledAssets,
        disabledOperators,
      );

      assets.forEach((asset) => {
        const status = getManagedObjectAlignmentStatus(
          asset,
          capability.autopilotEnabled,
          operatorAutopilotEnabled,
          disabledAssets,
          alignedManagedObjects,
        );

        if (!status) {
          return;
        }

        if (status === 'aligned') {
          appliedCount += 1;
          return;
        }

        outOfSyncCount += 1;
        outOfSyncItems.push({
          assetId: asset.asset,
          assetLabel: getManagedAssetDisplayLabel(asset.asset, t),
          capabilityId: capability.id,
          capabilityTitle: capability.title,
          operatorLabel: getOperatorCatalogLabel(operatorRow.operatorName, t),
          operatorName: operatorRow.operatorName,
        });
      });
    });
  });

  return {
    appliedCount,
    outOfSyncCount,
    outOfSyncItems,
    totalCount: appliedCount + outOfSyncCount,
  };
};

export const getRecommendedConfigurationNavigationItems = (
  overview: RecommendedConfigurationOverview,
): InventoryOverviewNavigationItem[] =>
  overview.outOfSyncItems.map((item) => ({
    assetId: item.assetId,
    capabilityId: item.capabilityId,
    description: `${item.capabilityTitle} · ${item.operatorLabel}`,
    id: `${item.capabilityId}:${item.operatorName}:${item.assetId}`,
    label: item.assetLabel,
    operatorName: item.operatorName,
    searchQuery: buildInventoryNavigationSearchQuery(
      item.capabilityTitle,
      item.operatorLabel,
      item.assetLabel,
    ),
  }));

export const getRecommendedConfigurationOverviewSummary = (
  overview: RecommendedConfigurationOverview,
  t: TFunction,
): { isHealthy: boolean; title: string } => {
  const { appliedCount, outOfSyncCount, totalCount } = overview;

  if (totalCount === 0) {
    return {
      isHealthy: true,
      title: t('No recommended settings to apply yet'),
    };
  }

  if (outOfSyncCount === 0) {
    return {
      isHealthy: true,
      title:
        totalCount === 1
          ? t('Recommended configuration is applied')
          : t('Recommended configuration is applied for all {{count}} settings', {
              count: totalCount,
            }),
    };
  }

  return {
    isHealthy: false,
    title:
      outOfSyncCount === 1
        ? t('1 setting is out of sync ({{applied}}/{{total}} applied)', {
            applied: appliedCount,
            total: totalCount,
          })
        : t('{{count}} settings are out of sync ({{applied}}/{{total}} applied)', {
            applied: appliedCount,
            count: outOfSyncCount,
            total: totalCount,
          }),
  };
};
