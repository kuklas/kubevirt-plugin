import { TFunction } from 'i18next';

import { SortByDirection } from '@patternfly/react-table';
import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';
import { OperatorDetailsMap } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/types';

import { getCapabilityAutopilotDisplay } from './getCapabilityAutopilotDisplay';
import { getCapabilityEnforcementDisplay } from './getCapabilityEnforcementDisplay';
import { getCapabilityFeatureStatusDisplay } from './getCapabilityFeatureStatusDisplay';
import { getCapabilityOperatorStatusDisplay } from './getCapabilityOperatorStatusDisplay';
import { getFeatureStatusSortRank } from './getFeatureHealthInboxDisplay';
import {
  getCapabilityRecommendedConfigurationFromAssets,
  RECOMMENDED_CONFIGURATION_SORT_RANK,
} from './getRecommendedConfigurationDisplay';
import { InventoryLayoutVariantId } from './inventoryLayoutVariants';
import { usesSplitOperatorStatusLayout } from './inventoryTableCopyVariant';
import {
  InventoryTableCopyVariant,
  showsFeatureManagementColumn,
  usesRecommendedConfigurationColumn,
} from './inventoryTableCopyVariant';
import { CapabilityId, CapabilityInstallStatus, CapabilityInventoryItem } from './types';

export type FeatureStatusSortContext = {
  alignedManagedObjectsById: Partial<Record<CapabilityId, Record<string, boolean>>>;
  alternativeOperatorsById: Partial<
    Record<CapabilityId, Partial<Record<VirtualizationFeatureOperators, boolean>>>
  >;
  disabledAssetsById: Partial<Record<CapabilityId, Record<string, boolean>>>;
  disabledOperatorsById: Partial<
    Record<CapabilityId, Partial<Record<VirtualizationFeatureOperators, boolean>>>
  >;
  isLiveScenario: boolean;
  operatorDetailsMap: OperatorDetailsMap;
};

export type CapabilityInventorySortColumn = 'installed' | 'management' | 'status' | 'title';

const INSTALL_STATUS_SORT_RANK: Record<CapabilityInstallStatus, number> = {
  degraded: 2,
  healthy: 3,
  installing: 1,
  missing: 0,
};

const ENFORCEMENT_STATE_SORT_RANK = {
  enforced: 3,
  'not-enforced': 0,
  pending: 1,
  unavailable: 2,
} as const;

const compareStrings = (left: string, right: string, direction: SortByDirection): number => {
  const result = left.localeCompare(right, undefined, { sensitivity: 'base' });

  return direction === SortByDirection.desc ? -result : result;
};

const getInstalledSortValue = (capability: CapabilityInventoryItem): number =>
  INSTALL_STATUS_SORT_RANK[capability.installStatus];

const getManagementSortValue = (
  capability: CapabilityInventoryItem,
  copyVariant: InventoryTableCopyVariant,
  isGlobalAutopilotEnabled: boolean,
  layoutVariantId: InventoryLayoutVariantId,
  t: TFunction,
): number | string => {
  if (
    showsFeatureManagementColumn(copyVariant, layoutVariantId) &&
    usesRecommendedConfigurationColumn(copyVariant, layoutVariantId)
  ) {
    return RECOMMENDED_CONFIGURATION_SORT_RANK[
      getCapabilityRecommendedConfigurationFromAssets(
        capability,
        undefined,
        undefined,
        undefined,
        t,
      ).kind
    ];
  }

  if (copyVariant === 'enforcement') {
    return ENFORCEMENT_STATE_SORT_RANK[getCapabilityEnforcementDisplay(capability, t).state];
  }

  const display = getCapabilityAutopilotDisplay(capability, isGlobalAutopilotEnabled, t);

  return `${display.mode}-${display.label}`;
};

const getStatusSortValue = (
  capability: CapabilityInventoryItem,
  copyVariant: InventoryTableCopyVariant,
  layoutVariantId: InventoryLayoutVariantId,
  featureStatusSortContext: FeatureStatusSortContext,
  t: TFunction,
): number => {
  const display = usesSplitOperatorStatusLayout(copyVariant, layoutVariantId)
    ? getCapabilityOperatorStatusDisplay(capability, {
        alternativeOperatorsById: featureStatusSortContext.alternativeOperatorsById,
        isLiveScenario: featureStatusSortContext.isLiveScenario,
        operatorDetailsMap: featureStatusSortContext.operatorDetailsMap,
        t,
      })
    : getCapabilityFeatureStatusDisplay(capability, {
        alignedManagedObjects: featureStatusSortContext.alignedManagedObjectsById[capability.id],
        alternativeOperatorsById: featureStatusSortContext.alternativeOperatorsById,
        disabledAssets: featureStatusSortContext.disabledAssetsById[capability.id],
        disabledOperators: featureStatusSortContext.disabledOperatorsById[capability.id],
        isLiveScenario: featureStatusSortContext.isLiveScenario,
        operatorDetailsMap: featureStatusSortContext.operatorDetailsMap,
        t,
      });

  return getFeatureStatusSortRank(display);
};

export const sortCapabilityInventoryItems = (
  items: CapabilityInventoryItem[],
  sortColumn: CapabilityInventorySortColumn,
  sortDirection: SortByDirection,
  copyVariant: InventoryTableCopyVariant,
  isGlobalAutopilotEnabled: boolean,
  layoutVariantId: InventoryLayoutVariantId,
  t: TFunction,
  featureStatusSortContext?: FeatureStatusSortContext,
): CapabilityInventoryItem[] => {
  const sorted = [...items].sort((left, right) => {
    if (sortColumn === 'title') {
      return compareStrings(left.title, right.title, sortDirection);
    }

    if (sortColumn === 'installed') {
      const rankDelta = getInstalledSortValue(left) - getInstalledSortValue(right);

      if (rankDelta !== 0) {
        return sortDirection === SortByDirection.desc ? -rankDelta : rankDelta;
      }

      return compareStrings(left.title, right.title, SortByDirection.asc);
    }

    if (sortColumn === 'status' && featureStatusSortContext) {
      const rankDelta =
        getStatusSortValue(left, copyVariant, layoutVariantId, featureStatusSortContext, t) -
        getStatusSortValue(right, copyVariant, layoutVariantId, featureStatusSortContext, t);

      if (rankDelta !== 0) {
        return sortDirection === SortByDirection.desc ? -rankDelta : rankDelta;
      }

      return compareStrings(left.title, right.title, SortByDirection.asc);
    }

    const leftValue = getManagementSortValue(
      left,
      copyVariant,
      isGlobalAutopilotEnabled,
      layoutVariantId,
      t,
    );
    const rightValue = getManagementSortValue(
      right,
      copyVariant,
      isGlobalAutopilotEnabled,
      layoutVariantId,
      t,
    );

    if (typeof leftValue === 'number' && typeof rightValue === 'number') {
      const rankDelta = leftValue - rightValue;

      if (rankDelta !== 0) {
        return sortDirection === SortByDirection.desc ? -rankDelta : rankDelta;
      }

      return compareStrings(left.title, right.title, SortByDirection.asc);
    }

    return compareStrings(String(leftValue), String(rightValue), sortDirection);
  });

  return sorted;
};
