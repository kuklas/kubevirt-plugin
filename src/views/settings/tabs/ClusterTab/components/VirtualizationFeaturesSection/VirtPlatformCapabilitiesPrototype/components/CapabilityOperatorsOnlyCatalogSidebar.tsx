import React, { FC, useMemo } from 'react';
import classNames from 'classnames';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Divider } from '@patternfly/react-core';

import { CapabilityOperatorCatalogFeatureFilter } from '../utils/capabilityOperatorCatalogEntries';
import { CapabilityInventoryItem } from '../utils/types';

type CapabilityOperatorsOnlyCatalogSidebarProps = {
  featureFilter: CapabilityOperatorCatalogFeatureFilter;
  items: CapabilityInventoryItem[];
  onFeatureFilterChange: (filter: CapabilityOperatorCatalogFeatureFilter) => void;
};

const CapabilityOperatorsOnlyCatalogSidebar: FC<CapabilityOperatorsOnlyCatalogSidebarProps> = ({
  featureFilter,
  items,
  onFeatureFilterChange,
}) => {
  const { t } = useKubevirtTranslation();

  const sortedFeatures = useMemo(
    () => [...items].sort((left, right) => left.title.localeCompare(right.title)),
    [items],
  );

  const featureSidebarItems = useMemo(
    () => sortedFeatures.map((feature) => ({ filter: feature.id, label: feature.title })),
    [sortedFeatures],
  );

  const renderSidebarItem = (filter: CapabilityOperatorCatalogFeatureFilter, label: string) => {
    const isActive = featureFilter === filter;

    return (
      <li key={filter} role="listitem">
        <button
          className={classNames('virt-platform-capability-catalog__sidebar-item', {
            'virt-platform-capability-catalog__sidebar-item--active': isActive,
          })}
          aria-current={isActive ? 'page' : undefined}
          data-test={`virt-platform-catalog-filter-${filter}`}
          onClick={() => onFeatureFilterChange(filter)}
          type="button"
        >
          {label}
        </button>
      </li>
    );
  };

  return (
    <nav
      aria-label={t('Catalog navigation')}
      className="virt-platform-capability-catalog__sidebar co-catalog-page__tabs"
    >
      <ul className="virt-platform-capability-catalog__sidebar-list" role="list">
        {renderSidebarItem('all', t('Recommended bundle'))}
      </ul>
      <div className="virt-platform-capability-catalog__sidebar-divider">
        <Divider />
      </div>
      <p className="virt-platform-capability-catalog__sidebar-section-title">{t('Features')}</p>
      <ul className="virt-platform-capability-catalog__sidebar-list" role="list">
        {featureSidebarItems.map(({ filter, label }) => renderSidebarItem(filter, label))}
      </ul>
    </nav>
  );
};

export default CapabilityOperatorsOnlyCatalogSidebar;
