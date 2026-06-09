import { useCallback, useMemo, useState } from 'react';
import { TFunction } from 'i18next';

import { SortByDirection } from '@patternfly/react-table';
import { ThSortType } from '@patternfly/react-table/dist/esm/components/Table/base/types';

import { InventoryTableCopyVariant } from './inventoryTableCopyVariant';
import {
  CapabilityInventorySortColumn,
  sortCapabilityInventoryItems,
} from './sortCapabilityInventoryItems';
import { CapabilityInventoryItem } from './types';

const SORT_COLUMN_BY_INDEX: Record<number, CapabilityInventorySortColumn> = {
  1: 'title',
  2: 'installed',
  3: 'management',
};

type UseCapabilityInventoryTableSortParams = {
  copyVariant: InventoryTableCopyVariant;
  isGlobalAutopilotEnabled: boolean;
  items: CapabilityInventoryItem[];
  t: TFunction;
};

export const useCapabilityInventoryTableSort = ({
  copyVariant,
  isGlobalAutopilotEnabled,
  items,
  t,
}: UseCapabilityInventoryTableSortParams) => {
  const [activeSortIndex, setActiveSortIndex] = useState(1);
  const [activeSortDirection, setActiveSortDirection] = useState<SortByDirection>(
    SortByDirection.asc,
  );

  const activeSortColumn = SORT_COLUMN_BY_INDEX[activeSortIndex] ?? 'title';

  const sortedItems = useMemo(
    () =>
      sortCapabilityInventoryItems(
        items,
        activeSortColumn,
        activeSortDirection,
        copyVariant,
        isGlobalAutopilotEnabled,
        t,
      ),
    [activeSortColumn, activeSortDirection, copyVariant, isGlobalAutopilotEnabled, items, t],
  );

  const getSortType = useCallback(
    (columnIndex: number): ThSortType | undefined => {
      const sortColumn = SORT_COLUMN_BY_INDEX[columnIndex];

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
    [activeSortDirection, activeSortIndex],
  );

  return { getSortType, sortedItems };
};
