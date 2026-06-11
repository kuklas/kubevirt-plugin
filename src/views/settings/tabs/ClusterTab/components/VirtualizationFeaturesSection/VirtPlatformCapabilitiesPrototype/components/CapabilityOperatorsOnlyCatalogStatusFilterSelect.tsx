import React, { FC, useMemo } from 'react';

import FormPFSelect from '@kubevirt-utils/components/FormPFSelect/FormPFSelect';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { SelectOption } from '@patternfly/react-core';

import { CapabilityOperatorCatalogStatusFilter } from '../utils/getOperatorCatalogEntryStatusFilter';

type CapabilityOperatorsOnlyCatalogStatusFilterSelectProps = {
  onStatusFilterChange: (value: CapabilityOperatorCatalogStatusFilter) => void;
  statusFilter: CapabilityOperatorCatalogStatusFilter;
};

const CapabilityOperatorsOnlyCatalogStatusFilterSelect: FC<
  CapabilityOperatorsOnlyCatalogStatusFilterSelectProps
> = ({ onStatusFilterChange, statusFilter }) => {
  const { t } = useKubevirtTranslation();

  const statusOptions = useMemo(
    () =>
      [
        { label: t('All statuses'), value: 'all' },
        { label: t('Up to date'), value: 'up-to-date' },
        { label: t('Update available'), value: 'update-available' },
        { label: t('Healthy'), value: 'healthy' },
        { label: t('Installing'), value: 'installing' },
        { label: t('Failed'), value: 'failed' },
        { label: t('Alternative solution'), value: 'alternative-solution' },
      ] as const,
    [t],
  );

  const selectedLabel = useMemo(
    () =>
      statusOptions.find((option) => option.value === statusFilter)?.label ??
      statusOptions[0].label,
    [statusFilter, statusOptions],
  );

  return (
    <FormPFSelect
      onSelect={(_event, value) =>
        onStatusFilterChange(value as CapabilityOperatorCatalogStatusFilter)
      }
      aria-label={t('Filter by operator status')}
      className="virt-platform-capability-catalog__header-status-filter"
      data-test="virt-platform-catalog-status-filter"
      selected={statusFilter}
      selectedLabel={selectedLabel}
    >
      {statusOptions.map((option) => (
        <SelectOption
          data-test-id={`virt-platform-catalog-status-filter-${option.value}`}
          key={option.value}
          value={option.value}
        >
          {option.label}
        </SelectOption>
      ))}
    </FormPFSelect>
  );
};

export default CapabilityOperatorsOnlyCatalogStatusFilterSelect;
