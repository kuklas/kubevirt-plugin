import React, { FC, RefObject, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import {
  BulkSelect,
  BulkSelectValue,
} from '@patternfly/react-component-groups/dist/dynamic/BulkSelect';
import {
  Button,
  ButtonVariant,
  SearchInput,
  Toolbar,
  ToolbarContent,
  ToolbarGroup,
  ToolbarItem,
} from '@patternfly/react-core';

import MetadataAnnotationsToolbarKebab from './MetadataAnnotationsToolbarKebab';

type MetadataAnnotationsToolbarProps = {
  filter: string;
  headerSelectRef: RefObject<HTMLInputElement>;
  onAddClick: () => void;
  onFilterChange: (value: string) => void;
  onRemoveSelected: () => void;
  onToggleSelectAllPage: (checked: boolean) => void;
  page: number;
  pageAllSelected: boolean;
  pageSomeSelected: boolean;
  perPage: number;
  selectedKeysCount: number;
  totalItems: number;
};

const MetadataAnnotationsToolbar: FC<MetadataAnnotationsToolbarProps> = ({
  filter,
  headerSelectRef,
  onAddClick,
  onFilterChange,
  onRemoveSelected,
  onToggleSelectAllPage,
  page,
  pageAllSelected,
  pageSomeSelected,
  perPage,
  selectedKeysCount,
  totalItems,
}) => {
  const { t } = useKubevirtTranslation();

  const pageCount = useMemo(() => {
    const start = (page - 1) * perPage;
    return Math.max(0, Math.min(perPage, totalItems - start));
  }, [page, perPage, totalItems]);

  return (
    <Toolbar ouiaId="metadata-annotations-toolbar">
      <ToolbarContent>
        <ToolbarGroup>
          <ToolbarItem>
            <input
              aria-hidden="true"
              checked={pageAllSelected}
              onChange={() => undefined}
              ref={headerSelectRef}
              style={{ height: 0, opacity: 0, position: 'absolute', width: 0 }}
              tabIndex={-1}
              type="checkbox"
            />
            <BulkSelect
              onSelect={(value) => {
                if (value === BulkSelectValue.page) {
                  onToggleSelectAllPage(true);
                  return;
                }
                if (value === BulkSelectValue.none || value === BulkSelectValue.nonePage) {
                  onToggleSelectAllPage(false);
                }
              }}
              canSelectAll={false}
              pageCount={pageCount}
              pagePartiallySelected={pageSomeSelected}
              pageSelected={pageAllSelected}
              selectedCount={selectedKeysCount}
              totalCount={totalItems}
            />
          </ToolbarItem>
          <ToolbarItem>
            <SearchInput
              aria-label={t('Filter annotations')}
              onChange={(_, v) => onFilterChange(v)}
              onClear={() => onFilterChange('')}
              placeholder={t('Filter annotations...')}
              value={filter}
            />
          </ToolbarItem>
        </ToolbarGroup>
        <ToolbarGroup align={{ default: 'alignStart' }}>
          <ToolbarItem>
            <Button onClick={onAddClick} variant={ButtonVariant.primary}>
              {t('Add annotation')}
            </Button>
          </ToolbarItem>
          <ToolbarItem>
            <MetadataAnnotationsToolbarKebab
              onRemoveSelected={onRemoveSelected}
              removeDisabled={selectedKeysCount === 0}
            />
          </ToolbarItem>
        </ToolbarGroup>
      </ToolbarContent>
    </Toolbar>
  );
};

export default MetadataAnnotationsToolbar;
