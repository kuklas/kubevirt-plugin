import React, { FC, useCallback, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import {
  BulkSelect,
  BulkSelectValue,
} from '@patternfly/react-component-groups/dist/dynamic/BulkSelect';
import { Flex, FlexItem, SearchInput } from '@patternfly/react-core';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import {
  AdvancedBundleSelection,
  getFilteredBundleOperatorNames,
  getSelectedBundleOperators,
  getSelectedFilteredBundleOperatorCount,
  isAllFilteredBundleOperatorsSelected,
  isSomeFilteredBundleOperatorsSelected,
  setFilteredBundleOperatorsSelection,
} from '../utils/advancedBundleSelection';
import { buildOperatorsToInstall } from '../utils/buildOperatorsToInstall';
import { AdvancedBundleInstallFilter } from '../utils/filterAdvancedBundleInventoryItems';
import { BundleFeatureSummary } from '../utils/getBundleFeatureSummaries';
import {
  getInventoryItemCountLabel,
  getSearchFeaturesOperatorsLabel,
} from '../utils/getInventoryCapabilityTerminology';
import { useInstallPlatformBundle } from '../utils/useInstallPlatformBundle';

import CapabilityAdvancedBundleInstallFilterSelect from './CapabilityAdvancedBundleInstallFilterSelect';
import CapabilityBundleInstallActionButton from './CapabilityBundleInstallActionButton';

type CapabilityAdvancedBundlePickerToolbarProps = {
  featureCount: number;
  featureSummaries: BundleFeatureSummary[];
  installFilter: AdvancedBundleInstallFilter;
  onInstallFilterChange: (value: AdvancedBundleInstallFilter) => void;
  onSearchChange: (value: string) => void;
  onSelectionChange: (selection: AdvancedBundleSelection) => void;
  searchQuery: string;
  selection: AdvancedBundleSelection;
};

const CapabilityAdvancedBundlePickerToolbar: FC<CapabilityAdvancedBundlePickerToolbarProps> = ({
  featureCount,
  featureSummaries,
  installFilter,
  onInstallFilterChange,
  onSearchChange,
  onSelectionChange,
  searchQuery,
  selection,
}) => {
  const { t } = useKubevirtTranslation();
  const { layoutVariantId } = useVirtCapabilityDemo();
  const searchLabel = getSearchFeaturesOperatorsLabel(layoutVariantId, t);
  const { installBundle } = useInstallPlatformBundle();

  const filteredOperatorCount = useMemo(
    () => getFilteredBundleOperatorNames(featureSummaries).length,
    [featureSummaries],
  );
  const selectedFilteredCount = useMemo(
    () => getSelectedFilteredBundleOperatorCount(featureSummaries, selection),
    [featureSummaries, selection],
  );
  const selectedOperators = useMemo(() => getSelectedBundleOperators(selection), [selection]);
  const isAllSelected = useMemo(
    () => isAllFilteredBundleOperatorsSelected(featureSummaries, selection),
    [featureSummaries, selection],
  );
  const isPartiallySelected = useMemo(
    () =>
      isSomeFilteredBundleOperatorsSelected(featureSummaries, selection) &&
      !isAllFilteredBundleOperatorsSelected(featureSummaries, selection),
    [featureSummaries, selection],
  );

  const handleBulkSelect = useCallback(
    (value: BulkSelectValue) => {
      if (value === BulkSelectValue.all) {
        onSelectionChange(setFilteredBundleOperatorsSelection(selection, featureSummaries, true));
        return;
      }

      if (value === BulkSelectValue.none) {
        onSelectionChange(setFilteredBundleOperatorsSelection(selection, featureSummaries, false));
      }
    },
    [featureSummaries, onSelectionChange, selection],
  );

  const handleInstallSelected = useCallback(() => {
    installBundle(buildOperatorsToInstall(selectedOperators));
  }, [installBundle, selectedOperators]);

  const installLabel =
    selectedOperators.length > 0
      ? t('Install selected ({{count}})', { count: selectedOperators.length })
      : t('Install selected');

  return (
    <Flex
      alignItems={{ default: 'alignItemsCenter' }}
      className="virt-platform-bundle-install-choice__advanced-toolbar"
      gap={{ default: 'gapMd' }}
      justifyContent={{ default: 'justifyContentSpaceBetween' }}
      wrap="wrap"
    >
      <Flex
        alignItems={{ default: 'alignItemsCenter' }}
        className="virt-platform-bundle-install-choice__advanced-toolbar-controls"
        gap={{ default: 'gapMd' }}
        wrap="wrap"
      >
        <FlexItem className="virt-platform-bundle-install-choice__advanced-bulk-select">
          <BulkSelect
            canSelectAll
            onSelect={handleBulkSelect}
            pagePartiallySelected={isPartiallySelected}
            pageSelected={isAllSelected}
            selectedCount={selectedFilteredCount}
            totalCount={filteredOperatorCount}
          />
        </FlexItem>
        <FlexItem className="virt-platform-bundle-install-choice__advanced-search">
          <SearchInput
            aria-label={searchLabel}
            data-test="virt-platform-advanced-bundle-search"
            onChange={(_event, value) => onSearchChange(value)}
            onClear={() => onSearchChange('')}
            placeholder={searchLabel}
            value={searchQuery}
          />
        </FlexItem>
        <FlexItem>
          <CapabilityAdvancedBundleInstallFilterSelect
            installFilter={installFilter}
            onInstallFilterChange={onInstallFilterChange}
          />
        </FlexItem>
        <FlexItem>
          <CapabilityBundleInstallActionButton
            data-test="virt-platform-advanced-bundle-install"
            isDisabled={selectedOperators.length === 0}
            label={installLabel}
            onClick={handleInstallSelected}
          />
        </FlexItem>
      </Flex>
      <FlexItem className="virt-platform-bundle-install-choice__advanced-feature-count">
        {getInventoryItemCountLabel(layoutVariantId, t, featureCount)}
      </FlexItem>
    </Flex>
  );
};

export default CapabilityAdvancedBundlePickerToolbar;
