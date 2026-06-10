import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Flex, FlexItem, FormSelect, FormSelectOption, SearchInput } from '@patternfly/react-core';

import { CapabilityOperatorCatalogEntry } from '../utils/capabilityOperatorCatalogEntries';
import { CapabilityOperatorCatalogSortOption } from '../utils/sortCapabilityOperatorCatalogEntries';

import CapabilityFeaturesInstallSummaryText from './CapabilityFeaturesInstallSummaryText';
import CapabilityOperatorsOnlyCatalogInstallButton from './CapabilityOperatorsOnlyCatalogInstallButton';

type CapabilityOperatorsOnlyCatalogHeaderProps = {
  canManageAutopilot: boolean;
  installedCount: number;
  installScopeEntries: CapabilityOperatorCatalogEntry[];
  itemCount: number;
  onSearchChange: (value: string) => void;
  onSortChange: (value: CapabilityOperatorCatalogSortOption) => void;
  searchQuery: string;
  sortOption: CapabilityOperatorCatalogSortOption;
  totalCount: number;
};

const CapabilityOperatorsOnlyCatalogHeader: FC<CapabilityOperatorsOnlyCatalogHeaderProps> = ({
  canManageAutopilot,
  installedCount,
  installScopeEntries,
  itemCount,
  onSearchChange,
  onSortChange,
  searchQuery,
  sortOption,
  totalCount,
}) => {
  const { t } = useKubevirtTranslation();

  return (
    <div className="virt-platform-capability-catalog__header">
      <Flex justifyContent={{ default: 'justifyContentSpaceBetween' }} wrap="wrap">
        <Flex alignItems={{ default: 'alignItemsCenter' }} gap={{ default: 'gapMd' }} wrap="wrap">
          <FlexItem>
            <SearchInput
              aria-label={t('Filter by keyword...')}
              className="co-catalog-page__input"
              data-test="virt-platform-catalog-search"
              id="virt-platform-catalog-filter-text-input"
              onChange={(_event, value) => onSearchChange(value)}
              onClear={() => onSearchChange('')}
              placeholder={t('Filter by keyword...')}
              type="text"
              value={searchQuery}
            />
          </FlexItem>
          <FlexItem>
            <CapabilityOperatorsOnlyCatalogInstallButton
              canManageAutopilot={canManageAutopilot}
              installScopeEntries={installScopeEntries}
            />
          </FlexItem>
          <FlexItem className="virt-platform-capability-catalog__install-summary">
            <CapabilityFeaturesInstallSummaryText installed={installedCount} total={totalCount} />
          </FlexItem>
        </Flex>
        <Flex alignItems={{ default: 'alignItemsCenter' }} gap={{ default: 'gapMd' }} wrap="wrap">
          <FlexItem>
            <FormSelect
              onChange={(_event, value) =>
                onSortChange(value as CapabilityOperatorCatalogSortOption)
              }
              aria-label={t('Sort operators')}
              data-test="virt-platform-catalog-sort"
              id="virt-platform-catalog-sort"
              value={sortOption}
            >
              <FormSelectOption label={t('Relevance')} value="relevance" />
              <FormSelectOption label={t('Status')} value="status" />
              <FormSelectOption label={t('Name')} value="name" />
            </FormSelect>
          </FlexItem>
          <FlexItem>
            <div className="co-catalog-page__num-items">
              {t('{{count}} operators', { count: itemCount })}
            </div>
          </FlexItem>
        </Flex>
      </Flex>
    </div>
  );
};

export default CapabilityOperatorsOnlyCatalogHeader;
