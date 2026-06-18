import { useCallback, useMemo, useState } from 'react';
import { TFunction } from 'i18next';

import { SortByDirection } from '@patternfly/react-table';
import { ThSortType } from '@patternfly/react-table/dist/esm/components/Table/base/types';

import { InventoryLayoutVariantId } from './inventoryLayoutVariants';
import {
  InventoryTableCopyVariant,
  showsSecondaryInventoryColumn,
  usesSplitOperatorStatusLayout,
  usesStatusConfigurationFeatureColumns,
} from './inventoryTableCopyVariant';
import {
  CapabilityInventorySortColumn,
  FeatureStatusSortContext,
  sortCapabilityInventoryItems,
} from './sortCapabilityInventoryItems';
import { CapabilityInventoryItem } from './types';

type UseCapabilityInventoryTableSortParams = {
  copyVariant: InventoryTableCopyVariant;
  featureStatusSortContext?: FeatureStatusSortContext;
  isGlobalAutopilotEnabled: boolean;
  items: CapabilityInventoryItem[];
  layoutVariantId: InventoryLayoutVariantId;
  t: TFunction;
};

const getSortColumnForIndex = (
  columnIndex: number,
  copyVariant: InventoryTableCopyVariant,
  layoutVariantId: InventoryLayoutVariantId,
): CapabilityInventorySortColumn | undefined => {
  if (columnIndex === 1) {
    return 'title';
  }

  if (usesStatusConfigurationFeatureColumns(copyVariant, layoutVariantId)) {
    if (columnIndex === 2) {
      return 'operator-status';
    }

    if (columnIndex === 3) {
      return 'configuration-mode';
    }

    return undefined;
  }

  if (columnIndex === 2) {
    return 'installed';
  }

  if (columnIndex === 3) {
    if (usesSplitOperatorStatusLayout(copyVariant, layoutVariantId)) {
      return 'operator-status';
    }

    if (showsSecondaryInventoryColumn(copyVariant, layoutVariantId)) {
      return 'management';
    }
  }

  return undefined;
};

const getDefaultSortIndex = (
  copyVariant: InventoryTableCopyVariant,
  layoutVariantId: InventoryLayoutVariantId,
): number => {
  if (usesStatusConfigurationFeatureColumns(copyVariant, layoutVariantId)) {
    return 2;
  }

  if (usesSplitOperatorStatusLayout(copyVariant, layoutVariantId)) {
    return 3;
  }

  return 1;
};

export const useCapabilityInventoryTableSort = ({
  copyVariant,
  featureStatusSortContext,
  isGlobalAutopilotEnabled,
  items,
  layoutVariantId,
  t,
}: UseCapabilityInventoryTableSortParams) => {
  const [activeSortIndex, setActiveSortIndex] = useState(() =>
    getDefaultSortIndex(copyVariant, layoutVariantId),
  );
  const [activeSortDirection, setActiveSortDirection] = useState<SortByDirection>(
    SortByDirection.asc,
  );

  const activeSortColumn =
    getSortColumnForIndex(activeSortIndex, copyVariant, layoutVariantId) ?? 'title';

  const sortedItems = useMemo(
    () =>
      sortCapabilityInventoryItems(
        items,
        activeSortColumn,
        activeSortDirection,
        copyVariant,
        isGlobalAutopilotEnabled,
        layoutVariantId,
        t,
        featureStatusSortContext,
      ),
    [
      activeSortColumn,
      activeSortDirection,
      copyVariant,
      featureStatusSortContext,
      isGlobalAutopilotEnabled,
      items,
      layoutVariantId,
      t,
    ],
  );

  const getSortType = useCallback(
    (columnIndex: number): ThSortType | undefined => {
      const sortColumn = getSortColumnForIndex(columnIndex, copyVariant, layoutVariantId);

      if (!sortColumn) {
        return undefined;
      }

      return {
        columnIndex,
        onSort: (_event, index, direction) => {
          setActiveSortIndex(index);
          setActiveSortDirection(direction);
        },
        sortBy: {
          defaultDirection: SortByDirection.asc,
          direction: activeSortDirection,
          index: activeSortIndex,
        },
      };
    },
    [activeSortDirection, activeSortIndex, copyVariant, layoutVariantId],
  );

  return { getSortType, sortedItems };
};
