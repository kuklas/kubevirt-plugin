import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Flex, FlexItem, SearchInput } from '@patternfly/react-core';

import {
  CapabilityOperatorCatalogEntry,
  CapabilityOperatorCatalogFeatureFilter,
  CapabilityOperatorCatalogInstallFilter,
  isCapabilityOperatorCatalogBundleFilter,
} from '../utils/capabilityOperatorCatalogEntries';
import { CapabilityOperatorCatalogStatusFilter } from '../utils/getOperatorCatalogEntryStatusFilter';

import CapabilityOperatorsOnlyCatalogInstallButton from './CapabilityOperatorsOnlyCatalogInstallButton';
import CapabilityOperatorsOnlyCatalogInstallFilterToggle from './CapabilityOperatorsOnlyCatalogInstallFilterToggle';
import CapabilityOperatorsOnlyCatalogStatusFilterSelect from './CapabilityOperatorsOnlyCatalogStatusFilterSelect';

type CapabilityOperatorsOnlyCatalogHeaderProps = {
  canManageAutopilot: boolean;
  featureFilter: CapabilityOperatorCatalogFeatureFilter;
  installFilter: CapabilityOperatorCatalogInstallFilter;
  installFilterCounts: {
    all: number;
    installed: number;
    notInstalled: number;
  };
  installScopeEntries: CapabilityOperatorCatalogEntry[];
  onInstallFilterChange: (value: CapabilityOperatorCatalogInstallFilter) => void;
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (value: CapabilityOperatorCatalogStatusFilter) => void;
  searchQuery: string;
  statusFilter: CapabilityOperatorCatalogStatusFilter;
};

const CapabilityOperatorsOnlyCatalogHeader: FC<CapabilityOperatorsOnlyCatalogHeaderProps> = ({
  canManageAutopilot,
  featureFilter,
  installFilter,
  installFilterCounts,
  installScopeEntries,
  onInstallFilterChange,
  onSearchChange,
  onStatusFilterChange,
  searchQuery,
  statusFilter,
}) => {
  const { t } = useKubevirtTranslation();

  return (
    <div className="virt-platform-capability-catalog__header">
      <Flex
        alignItems={{ default: 'alignItemsCenter' }}
        className="virt-platform-capability-catalog__header-toolbar"
        flexWrap={{ default: 'nowrap' }}
        gap={{ default: 'gapSm' }}
      >
        <FlexItem className="virt-platform-capability-catalog__header-item">
          <CapabilityOperatorsOnlyCatalogStatusFilterSelect
            onStatusFilterChange={onStatusFilterChange}
            statusFilter={statusFilter}
          />
        </FlexItem>
        <FlexItem className="virt-platform-capability-catalog__header-search">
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
        <FlexItem className="virt-platform-capability-catalog__header-item">
          <CapabilityOperatorsOnlyCatalogInstallButton
            installScope={
              isCapabilityOperatorCatalogBundleFilter(featureFilter) ? 'bundle' : 'feature'
            }
            canManageAutopilot={canManageAutopilot}
            installScopeEntries={installScopeEntries}
          />
        </FlexItem>
        <FlexItem className="virt-platform-capability-catalog__header-item">
          <CapabilityOperatorsOnlyCatalogInstallFilterToggle
            installFilter={installFilter}
            installFilterCounts={installFilterCounts}
            onInstallFilterChange={onInstallFilterChange}
          />
        </FlexItem>
      </Flex>
    </div>
  );
};

export default CapabilityOperatorsOnlyCatalogHeader;
