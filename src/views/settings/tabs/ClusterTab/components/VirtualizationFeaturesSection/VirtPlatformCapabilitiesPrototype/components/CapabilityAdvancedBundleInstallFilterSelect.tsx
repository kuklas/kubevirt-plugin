import React, { FC, useMemo } from 'react';

import FormPFSelect from '@kubevirt-utils/components/FormPFSelect/FormPFSelect';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { SelectOption } from '@patternfly/react-core';

import { AdvancedBundleInstallFilter } from '../utils/filterAdvancedBundleInventoryItems';

type CapabilityAdvancedBundleInstallFilterSelectProps = {
  installFilter: AdvancedBundleInstallFilter;
  onInstallFilterChange: (value: AdvancedBundleInstallFilter) => void;
};

const CapabilityAdvancedBundleInstallFilterSelect: FC<
  CapabilityAdvancedBundleInstallFilterSelectProps
> = ({ installFilter, onInstallFilterChange }) => {
  const { t } = useKubevirtTranslation();

  const filterOptions = useMemo(
    () =>
      [
        { label: t('All statuses'), value: 'all' },
        { label: t('Not installed'), value: 'not-installed' },
        { label: t('Installed'), value: 'installed' },
        { label: t('Installing'), value: 'installing' },
        { label: t('Needs attention'), value: 'needs-attention' },
      ] as const,
    [t],
  );

  const selectedLabel = useMemo(
    () =>
      filterOptions.find((option) => option.value === installFilter)?.label ??
      filterOptions[0].label,
    [filterOptions, installFilter],
  );

  return (
    <FormPFSelect
      aria-label={t('Filter by installation status')}
      className="virt-platform-bundle-install-choice__advanced-filter"
      data-test="virt-platform-advanced-bundle-install-filter"
      onSelect={(_event, value) => onInstallFilterChange(value as AdvancedBundleInstallFilter)}
      selected={installFilter}
      selectedLabel={selectedLabel}
    >
      {filterOptions.map((option) => (
        <SelectOption
          data-test-id={`virt-platform-advanced-bundle-install-filter-${option.value}`}
          key={option.value}
          value={option.value}
        >
          {option.label}
        </SelectOption>
      ))}
    </FormPFSelect>
  );
};

export default CapabilityAdvancedBundleInstallFilterSelect;
