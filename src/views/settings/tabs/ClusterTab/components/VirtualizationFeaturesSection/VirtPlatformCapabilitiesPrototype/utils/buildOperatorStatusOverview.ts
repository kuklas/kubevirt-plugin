import { TFunction } from 'i18next';

import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';
import { OperatorDetailsMap } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/types';

import { getCapabilityOperatorRows } from './getCapabilityOperatorOverview';
import {
  buildInventoryNavigationSearchQuery,
  InventoryOverviewNavigationItem,
} from './inventoryNavigation';
import { CapabilityId, CapabilityInstallStatus, CapabilityInventoryItem } from './types';

export type OperatorStatusOverviewRow = {
  operatorLabel: string;
  operatorName: VirtualizationFeatureOperators;
  status: CapabilityInstallStatus;
  usingAlternativeSolution: boolean;
};

export type OperatorStatusOverviewGroup = {
  capabilityId: CapabilityId;
  capabilityTitle: string;
  operators: OperatorStatusOverviewRow[];
};

export type OperatorStatusOverview = {
  groups: OperatorStatusOverviewGroup[];
  healthyCount: number;
  needsAttentionCount: number;
  totalCount: number;
};

const isOperatorHealthy = (row: OperatorStatusOverviewRow): boolean =>
  row.usingAlternativeSolution || row.status === 'healthy';

export const buildOperatorStatusOverview = (
  items: CapabilityInventoryItem[],
  operatorDetailsMap: OperatorDetailsMap | undefined,
  isLiveScenario: boolean,
  alternativeOperatorsById: Partial<
    Record<CapabilityId, Partial<Record<VirtualizationFeatureOperators, boolean>>>
  >,
  t: TFunction,
): OperatorStatusOverview => {
  const groups: OperatorStatusOverviewGroup[] = items.map((capability) => ({
    capabilityId: capability.id,
    capabilityTitle: capability.title,
    operators: getCapabilityOperatorRows(
      capability,
      operatorDetailsMap,
      isLiveScenario,
      t,
      alternativeOperatorsById,
    ).map((row) => ({
      operatorLabel: row.label,
      operatorName: row.operatorName,
      status: row.status,
      usingAlternativeSolution: row.usingAlternativeSolution,
    })),
  }));

  const totalCount = groups.reduce((sum, group) => sum + group.operators.length, 0);
  const healthyCount = groups.reduce(
    (sum, group) => sum + group.operators.filter(isOperatorHealthy).length,
    0,
  );

  return {
    groups,
    healthyCount,
    needsAttentionCount: totalCount - healthyCount,
    totalCount,
  };
};

export const getOperatorStatusNavigationItems = (
  overview: OperatorStatusOverview,
): InventoryOverviewNavigationItem[] =>
  overview.groups.flatMap((group) =>
    group.operators
      .filter((operator) => !isOperatorHealthy(operator))
      .map((operator) => ({
        capabilityId: group.capabilityId,
        description: group.capabilityTitle,
        id: `${group.capabilityId}:${operator.operatorName}`,
        label: operator.operatorLabel,
        operatorName: operator.operatorName,
        searchQuery: buildInventoryNavigationSearchQuery(
          group.capabilityTitle,
          operator.operatorLabel,
        ),
      })),
  );

export const getOperatorStatusOverviewSummary = (
  overview: OperatorStatusOverview,
  t: TFunction,
): { isHealthy: boolean; title: string } => {
  const { healthyCount, needsAttentionCount, totalCount } = overview;

  if (needsAttentionCount === 0) {
    return {
      isHealthy: true,
      title:
        totalCount === 1
          ? t('1 operator installed')
          : t('All {{count}} operators are installed', { count: totalCount }),
    };
  }

  return {
    isHealthy: false,
    title:
      needsAttentionCount === 1
        ? t('1 operator needs attention ({{healthy}}/{{total}} installed)', {
            healthy: healthyCount,
            total: totalCount,
          })
        : t('{{count}} operators need attention ({{healthy}}/{{total}} installed)', {
            count: needsAttentionCount,
            healthy: healthyCount,
            total: totalCount,
          }),
  };
};
