import React, { FC, useCallback, useMemo, useState } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Card, Content, ContentVariants, Flex, FlexItem, Stack } from '@patternfly/react-core';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import {
  buildCapabilityOperatorCatalogEntries,
  CapabilityOperatorCatalogEntry,
  CapabilityOperatorCatalogFeatureFilter,
  CapabilityOperatorCatalogInstallFilter,
  filterCapabilityOperatorCatalogByFeature,
  filterCapabilityOperatorCatalogByInstallStatus,
  filterCapabilityOperatorCatalogBySearch,
  isCapabilityOperatorCatalogBundleFilter,
  isOperatorCatalogEntryInstalled,
} from '../utils/capabilityOperatorCatalogEntries';
import {
  CapabilityOperatorCatalogStatusFilter,
  filterCapabilityOperatorCatalogByStatus,
} from '../utils/getOperatorCatalogEntryStatusFilter';
import { sortCapabilityOperatorCatalogEntries } from '../utils/sortCapabilityOperatorCatalogEntries';
import { CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';

import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';
import CapabilityOperatorsOnlyCatalogCard from './CapabilityOperatorsOnlyCatalogCard';
import CapabilityOperatorsOnlyCatalogContentIntro from './CapabilityOperatorsOnlyCatalogContentIntro';
import CapabilityOperatorsOnlyCatalogDrawer from './CapabilityOperatorsOnlyCatalogDrawer';
import CapabilityOperatorsOnlyCatalogHeader from './CapabilityOperatorsOnlyCatalogHeader';
import CapabilityOperatorsOnlyCatalogSidebar from './CapabilityOperatorsOnlyCatalogSidebar';

type CapabilityOperatorsOnlyCatalogInventoryProps = {
  canManageAutopilot: boolean;
  items: CapabilityInventoryItem[];
  onRequestOperatorOptOut: (target: OperatorAutopilotOptOutTarget) => void;
  onRequestOperatorUninstall: (target: OperatorUninstallTarget) => void;
};

const CapabilityOperatorsOnlyCatalogInventory: FC<CapabilityOperatorsOnlyCatalogInventoryProps> = ({
  canManageAutopilot,
  items,
  onRequestOperatorOptOut,
  onRequestOperatorUninstall,
}) => {
  const { t } = useKubevirtTranslation();
  const { scenarioId } = useVirtCapabilityDemo();
  const isLiveScenario = scenarioId === 'live';
  const { operatorDetailsMap, operatorItemsMap } = useVirtualizationFeaturesContext();
  const { alternativeOperatorsById } = useVirtPlatformCapabilitiesAutopilot();
  const [selectedEntry, setSelectedEntry] = useState<CapabilityOperatorCatalogEntry | null>(null);
  const [featureFilter, setFeatureFilter] = useState<CapabilityOperatorCatalogFeatureFilter>('all');
  const [installFilter, setInstallFilter] = useState<CapabilityOperatorCatalogInstallFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<CapabilityOperatorCatalogStatusFilter>('all');

  const handleCloseDetail = useCallback(() => setSelectedEntry(null), []);

  const catalogEntries = useMemo(
    () =>
      buildCapabilityOperatorCatalogEntries(
        items,
        operatorDetailsMap,
        isLiveScenario,
        t,
        alternativeOperatorsById,
      ),
    [alternativeOperatorsById, isLiveScenario, items, operatorDetailsMap, t],
  );

  const featureScopedEntries = useMemo(
    () => filterCapabilityOperatorCatalogByFeature(catalogEntries, featureFilter),
    [catalogEntries, featureFilter],
  );

  const installFilterCounts = useMemo(() => {
    const installed = featureScopedEntries.filter(isOperatorCatalogEntryInstalled).length;

    return {
      all: featureScopedEntries.length,
      installed,
      notInstalled: featureScopedEntries.length - installed,
    };
  }, [featureScopedEntries]);

  const filteredEntries = useMemo(() => {
    const installFilteredEntries = filterCapabilityOperatorCatalogByInstallStatus(
      featureScopedEntries,
      installFilter,
    );
    const statusFilteredEntries = filterCapabilityOperatorCatalogByStatus(
      installFilteredEntries,
      statusFilter,
      isLiveScenario,
      operatorItemsMap,
    );
    const searchedEntries = filterCapabilityOperatorCatalogBySearch(
      statusFilteredEntries,
      searchQuery,
      t,
    );

    return sortCapabilityOperatorCatalogEntries(searchedEntries, 'status');
  }, [
    featureScopedEntries,
    installFilter,
    isLiveScenario,
    operatorItemsMap,
    searchQuery,
    statusFilter,
    t,
  ]);

  const selectedFeature = useMemo(
    () =>
      isCapabilityOperatorCatalogBundleFilter(featureFilter)
        ? undefined
        : items.find((item) => item.id === featureFilter),
    [featureFilter, items],
  );

  const contentTitle = isCapabilityOperatorCatalogBundleFilter(featureFilter)
    ? t('Recommended bundle')
    : selectedFeature?.title ?? '';
  const contentDescription = isCapabilityOperatorCatalogBundleFilter(featureFilter)
    ? t(
        'Install the recommended operator bundle to enable virtualization features on your cluster. Browse operators by feature or select an operator to review installation status.',
      )
    : selectedFeature?.description;

  return (
    <>
      <Card className="virt-platform-capability-catalog__page pf-v6-u-pt-md" isPlain>
        <Flex flexWrap={{ default: 'nowrap' }}>
          <FlexItem className="pf-v6-u-flex-shrink-0">
            <CapabilityOperatorsOnlyCatalogSidebar
              featureFilter={featureFilter}
              items={items}
              onFeatureFilterChange={setFeatureFilter}
            />
          </FlexItem>
          <FlexItem grow={{ default: 'grow' }}>
            <Stack className="co-catalog-page__content virt-platform-capability-catalog__content">
              <CapabilityOperatorsOnlyCatalogContentIntro
                description={contentDescription}
                title={contentTitle}
              />
              <CapabilityOperatorsOnlyCatalogHeader
                installScopeEntries={
                  isCapabilityOperatorCatalogBundleFilter(featureFilter)
                    ? catalogEntries
                    : featureScopedEntries
                }
                canManageAutopilot={canManageAutopilot}
                featureFilter={featureFilter}
                installFilter={installFilter}
                installFilterCounts={installFilterCounts}
                onInstallFilterChange={setInstallFilter}
                onSearchChange={setSearchQuery}
                onStatusFilterChange={setStatusFilter}
                searchQuery={searchQuery}
                statusFilter={statusFilter}
              />
              {filteredEntries.length === 0 ? (
                <Content component={ContentVariants.p}>
                  {t('No matching features or operators')}
                </Content>
              ) : (
                <div
                  aria-label={t('Recommended virtualization operators')}
                  className="virt-platform-capability-catalog__grid co-catalog-page__grid"
                  role="list"
                >
                  {filteredEntries.map((entry) => (
                    <div
                      key={`${entry.capability.id}-${entry.operatorRow.operatorName}`}
                      role="listitem"
                    >
                      <CapabilityOperatorsOnlyCatalogCard
                        entry={entry}
                        onSelect={setSelectedEntry}
                      />
                    </div>
                  ))}
                </div>
              )}
            </Stack>
          </FlexItem>
        </Flex>
      </Card>
      <CapabilityOperatorsOnlyCatalogDrawer
        canManageAutopilot={canManageAutopilot}
        entry={selectedEntry}
        isOpen={selectedEntry !== null}
        onClose={handleCloseDetail}
        onRequestOperatorOptOut={onRequestOperatorOptOut}
        onRequestOperatorUninstall={onRequestOperatorUninstall}
      />
    </>
  );
};

export default CapabilityOperatorsOnlyCatalogInventory;
