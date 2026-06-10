import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { ToggleGroup, ToggleGroupItem } from '@patternfly/react-core';

import { FeatureHealthFilter } from '../utils/getFeatureHealthInboxDisplay';

type FeatureHealthInboxFiltersProps = {
  needsActionCount: number;
  onChange: (filter: FeatureHealthFilter) => void;
  selectedFilter: FeatureHealthFilter;
  totalCount: number;
  upToDateCount: number;
};

const FeatureHealthInboxFilters: FC<FeatureHealthInboxFiltersProps> = ({
  needsActionCount,
  onChange,
  selectedFilter,
  totalCount,
  upToDateCount,
}) => {
  const { t } = useKubevirtTranslation();

  return (
    <ToggleGroup
      aria-label={t('Filter features')}
      className="virt-platform-feature-health-inbox__filters"
    >
      <ToggleGroupItem
        buttonId="virt-platform-health-filter-all"
        isSelected={selectedFilter === 'all'}
        onChange={() => onChange('all')}
        text={t('All ({{count}})', { count: totalCount })}
      />
      <ToggleGroupItem
        buttonId="virt-platform-health-filter-needs-action"
        isSelected={selectedFilter === 'needs-action'}
        onChange={() => onChange('needs-action')}
        text={t('Needs action ({{count}})', { count: needsActionCount })}
      />
      <ToggleGroupItem
        buttonId="virt-platform-health-filter-up-to-date"
        isSelected={selectedFilter === 'up-to-date'}
        onChange={() => onChange('up-to-date')}
        text={t('Up to date ({{count}})', { count: upToDateCount })}
      />
    </ToggleGroup>
  );
};

export default FeatureHealthInboxFilters;
