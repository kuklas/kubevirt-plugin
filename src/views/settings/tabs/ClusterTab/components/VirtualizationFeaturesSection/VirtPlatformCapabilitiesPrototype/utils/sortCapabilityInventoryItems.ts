import { TFunction } from 'i18next';

import { SortByDirection } from '@patternfly/react-table';

import { getCapabilityAutopilotDisplay } from './getCapabilityAutopilotDisplay';
import { getCapabilityEnforcementDisplay } from './getCapabilityEnforcementDisplay';
import { InventoryTableCopyVariant } from './inventoryTableCopyVariant';
import { CapabilityInstallStatus, CapabilityInventoryItem } from './types';

export type CapabilityInventorySortColumn = 'installed' | 'management' | 'title';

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
  t: TFunction,
): number | string => {
  if (copyVariant === 'enforcement') {
    return ENFORCEMENT_STATE_SORT_RANK[getCapabilityEnforcementDisplay(capability, t).state];
  }

  const display = getCapabilityAutopilotDisplay(capability, isGlobalAutopilotEnabled, t);

  return `${display.mode}-${display.label}`;
};

export const sortCapabilityInventoryItems = (
  items: CapabilityInventoryItem[],
  sortColumn: CapabilityInventorySortColumn,
  sortDirection: SortByDirection,
  copyVariant: InventoryTableCopyVariant,
  isGlobalAutopilotEnabled: boolean,
  t: TFunction,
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

    const leftValue = getManagementSortValue(left, copyVariant, isGlobalAutopilotEnabled, t);
    const rightValue = getManagementSortValue(right, copyVariant, isGlobalAutopilotEnabled, t);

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
