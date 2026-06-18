import { TFunction } from 'i18next';

import { SortByDirection } from '@patternfly/react-table';
import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';
import { OperatorDetailsMap } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/utils/types';

import { getCapabilityAutopilotDisplay } from './getCapabilityAutopilotDisplay';
import { getCapabilityEnforcementDisplay } from './getCapabilityEnforcementDisplay';
import { getCapabilityOperatorStatusDisplay } from './getCapabilityOperatorStatusDisplay';
import { getFeatureConfigurationModeDisplay } from './getConfigurationModeDisplay';
import {
  getFeatureRecommendedSettingsDisplay,
  RECOMMENDED_SETTINGS_SORT_RANK,
} from './getFeatureRecommendedSettingsDisplay';
import {
  getCapabilityRecommendedConfigurationFromAssets,
  RECOMMENDED_CONFIGURATION_SORT_RANK,
} from './getRecommendedConfigurationDisplay';
import { InventoryLayoutVariantId } from './inventoryLayoutVariants';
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
  ignoredOperatorRecommendationRevisionById: Partial<
    Record<CapabilityId, Partial<Record<VirtualizationFeatureOperators, string>>>
  >;
  ignoredRecommendationRevisionById: Partial<Record<CapabilityId, string>>;
  isLiveScenario: boolean;
  operatorDetailsMap: OperatorDetailsMap;
};

export type CapabilityInventorySortColumn =
  | 'configuration-mode'
  | 'installed'
  | 'management'
  | 'operator-status'
  | 'recommended-settings'
  | 'title';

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

const OPERATOR_STATUS_TONE_RANK: Record<string, number> = {
  danger: 0,
  default: 2,
  muted: 3,
  warning: 1,
};

const getOperatorStatusToneRank = (tone: string): number => OPERATOR_STATUS_TONE_RANK[tone] ?? 4;

const getOperatorStatusSortValue = (
  capability: CapabilityInventoryItem,
  featureStatusSortContext: FeatureStatusSortContext,
  t: TFunction,
): number => {
  const display = getCapabilityOperatorStatusDisplay(capability, {
    alternativeOperatorsById: featureStatusSortContext.alternativeOperatorsById,
    isLiveScenario: featureStatusSortContext.isLiveScenario,
    operatorDetailsMap: featureStatusSortContext.operatorDetailsMap,
    t,
  });

  const categoryRank = display.filterCategory === 'needs-action' ? 0 : 1;
  const toneRank = getOperatorStatusToneRank(display.tone);

  return categoryRank * 10 + toneRank;
};

const getConfigurationModeSortValue = (
  capability: CapabilityInventoryItem,
  featureStatusSortContext: FeatureStatusSortContext,
  t: TFunction,
): number => {
  const display = getFeatureConfigurationModeDisplay(
    capability,
    featureStatusSortContext.disabledAssetsById[capability.id],
    featureStatusSortContext.disabledOperatorsById[capability.id],
    featureStatusSortContext.alignedManagedObjectsById[capability.id],
    t,
    featureStatusSortContext.ignoredRecommendationRevisionById[capability.id],
    undefined,
    featureStatusSortContext.ignoredOperatorRecommendationRevisionById[capability.id],
  );

  if (!display.needsAttention) {
    if (display.mode === 'not-applicable') {
      return 5;
    }

    if (display.mode === 'recommended') {
      return 2;
    }

    if (display.mode === 'mixed') {
      return 3;
    }

    return 4;
  }

  if (display.mode === 'recommended') {
    return 0;
  }

  return 1;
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

    if (sortColumn === 'operator-status' && featureStatusSortContext) {
      const rankDelta =
        getOperatorStatusSortValue(left, featureStatusSortContext, t) -
        getOperatorStatusSortValue(right, featureStatusSortContext, t);

      if (rankDelta !== 0) {
        return sortDirection === SortByDirection.desc ? -rankDelta : rankDelta;
      }

      return compareStrings(left.title, right.title, SortByDirection.asc);
    }

    if (sortColumn === 'configuration-mode' && featureStatusSortContext) {
      const rankDelta =
        getConfigurationModeSortValue(left, featureStatusSortContext, t) -
        getConfigurationModeSortValue(right, featureStatusSortContext, t);

      if (rankDelta !== 0) {
        return sortDirection === SortByDirection.desc ? -rankDelta : rankDelta;
      }

      return compareStrings(left.title, right.title, SortByDirection.asc);
    }

    if (sortColumn === 'recommended-settings' && featureStatusSortContext) {
      const leftDisplay = getFeatureRecommendedSettingsDisplay(
        left,
        featureStatusSortContext.disabledAssetsById[left.id],
        featureStatusSortContext.disabledOperatorsById[left.id],
        featureStatusSortContext.alignedManagedObjectsById[left.id],
        t,
      );
      const rightDisplay = getFeatureRecommendedSettingsDisplay(
        right,
        featureStatusSortContext.disabledAssetsById[right.id],
        featureStatusSortContext.disabledOperatorsById[right.id],
        featureStatusSortContext.alignedManagedObjectsById[right.id],
        t,
      );
      const rankDelta =
        RECOMMENDED_SETTINGS_SORT_RANK[leftDisplay.kind] -
        RECOMMENDED_SETTINGS_SORT_RANK[rightDisplay.kind];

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
