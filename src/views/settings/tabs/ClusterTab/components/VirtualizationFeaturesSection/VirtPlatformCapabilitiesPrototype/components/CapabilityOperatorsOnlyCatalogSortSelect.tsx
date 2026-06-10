import React, { FC, useMemo } from 'react';

import FormPFSelect from '@kubevirt-utils/components/FormPFSelect/FormPFSelect';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { SelectOption } from '@patternfly/react-core';

import { CapabilityOperatorCatalogSortOption } from '../utils/sortCapabilityOperatorCatalogEntries';

type CapabilityOperatorsOnlyCatalogSortSelectProps = {
  onSortChange: (value: CapabilityOperatorCatalogSortOption) => void;
  sortOption: CapabilityOperatorCatalogSortOption;
};

const CapabilityOperatorsOnlyCatalogSortSelect: FC<
  CapabilityOperatorsOnlyCatalogSortSelectProps
> = ({ onSortChange, sortOption }) => {
  const { t } = useKubevirtTranslation();

  const sortOptions = useMemo(
    () =>
      [
        { label: t('Relevance'), value: 'relevance' },
        { label: t('Needs attention'), value: 'status' },
        { label: t('Name'), value: 'name' },
      ] as const,
    [t],
  );

  const selectedLabel = useMemo(
    () => sortOptions.find((option) => option.value === sortOption)?.label ?? sortOptions[0].label,
    [sortOption, sortOptions],
  );

  return (
    <FormPFSelect
      toggleProps={{
        'data-test-id': 'virt-platform-catalog-sort',
      }}
      aria-label={t('Sort operators')}
      className="virt-platform-capability-catalog__header-sort"
      onSelect={(_event, value) => onSortChange(value as CapabilityOperatorCatalogSortOption)}
      selected={sortOption}
      selectedLabel={selectedLabel}
    >
      {sortOptions.map((option) => (
        <SelectOption
          data-test-id={`virt-platform-catalog-sort-${option.value}`}
          key={option.value}
          value={option.value}
        >
          {option.label}
        </SelectOption>
      ))}
    </FormPFSelect>
  );
};

export default CapabilityOperatorsOnlyCatalogSortSelect;
