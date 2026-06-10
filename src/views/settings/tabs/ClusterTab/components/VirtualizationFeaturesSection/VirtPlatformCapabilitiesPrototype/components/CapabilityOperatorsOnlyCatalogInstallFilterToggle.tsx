import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { ToggleGroup, ToggleGroupItem } from '@patternfly/react-core';

import { CapabilityOperatorCatalogInstallFilter } from '../utils/capabilityOperatorCatalogEntries';

type CapabilityOperatorsOnlyCatalogInstallFilterToggleProps = {
  installFilter: CapabilityOperatorCatalogInstallFilter;
  installFilterCounts: {
    all: number;
    installed: number;
    notInstalled: number;
  };
  onInstallFilterChange: (value: CapabilityOperatorCatalogInstallFilter) => void;
};

const CapabilityOperatorsOnlyCatalogInstallFilterToggle: FC<
  CapabilityOperatorsOnlyCatalogInstallFilterToggleProps
> = ({ installFilter, installFilterCounts, onInstallFilterChange }) => {
  const { t } = useKubevirtTranslation();

  return (
    <ToggleGroup
      aria-label={t('Filter by installation')}
      className="virt-platform-capability-catalog__install-filter"
      data-test="virt-platform-catalog-install-filter"
      isCompact
    >
      <ToggleGroupItem
        buttonId="virt-platform-catalog-install-filter-all"
        data-test="virt-platform-catalog-install-filter-all"
        isSelected={installFilter === 'all'}
        onChange={() => onInstallFilterChange('all')}
        text={t('All ({{count}})', { count: installFilterCounts.all })}
      />
      <ToggleGroupItem
        buttonId="virt-platform-catalog-install-filter-installed"
        data-test="virt-platform-catalog-install-filter-installed"
        isSelected={installFilter === 'installed'}
        onChange={() => onInstallFilterChange('installed')}
        text={t('Installed ({{count}})', { count: installFilterCounts.installed })}
      />
      <ToggleGroupItem
        buttonId="virt-platform-catalog-install-filter-not-installed"
        data-test="virt-platform-catalog-install-filter-not-installed"
        isSelected={installFilter === 'not-installed'}
        onChange={() => onInstallFilterChange('not-installed')}
        text={t('Not installed ({{count}})', { count: installFilterCounts.notInstalled })}
      />
    </ToggleGroup>
  );
};

export default CapabilityOperatorsOnlyCatalogInstallFilterToggle;
