import React, { FC, useMemo, useState } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Divider } from '@patternfly/react-core';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import { AdvancedBundleSelection } from '../utils/advancedBundleSelection';
import {
  AdvancedBundleInstallFilter,
  filterAdvancedBundleInventoryItems,
} from '../utils/filterAdvancedBundleInventoryItems';
import { getAdvancedBundleFeatureSummaries } from '../utils/getBundleFeatureSummaries';
import { InventoryTableCopyVariant } from '../utils/inventoryTableCopyVariant';
import { CapabilityId, CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import CapabilityAdvancedBundlePickerToolbar from './CapabilityAdvancedBundlePickerToolbar';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityInventoryTable from './CapabilityInventoryTable';
import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';
import { OperatorRecommendedSettingsViewTarget } from './CapabilityOperatorRecommendedSettingsModal';

type CapabilityAdvancedBundlePickerTableProps = {
  canManageAutopilot: boolean;
  copyVariant?: InventoryTableCopyVariant;
  items: CapabilityInventoryItem[];
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestManualControl?: (capability: CapabilityInventoryItem) => void;
  onRequestOperatorOptOut: (target: OperatorAutopilotOptOutTarget) => void;
  onRequestOperatorUninstall: (target: OperatorUninstallTarget) => void;
  onRequestUninstallAll: (capability: CapabilityInventoryItem) => void;
  onRequestViewConfiguration?: (target: AssetConfigViewTarget) => void;
  onRequestViewOperatorRecommendedSettings?: (
    target: OperatorRecommendedSettingsViewTarget,
  ) => void;
  onResumeEnforcement?: (id: CapabilityId) => void;
  onSelectionChange: (selection: AdvancedBundleSelection) => void;
  selection: AdvancedBundleSelection;
};

const CapabilityAdvancedBundlePickerTable: FC<CapabilityAdvancedBundlePickerTableProps> = ({
  canManageAutopilot,
  copyVariant = 'operators-only',
  items,
  onRequestAssetOptOut,
  onRequestManualControl,
  onRequestOperatorOptOut,
  onRequestOperatorUninstall,
  onRequestUninstallAll,
  onRequestViewConfiguration,
  onRequestViewOperatorRecommendedSettings,
  onResumeEnforcement,
  onSelectionChange,
  selection,
}) => {
  const { t } = useKubevirtTranslation();
  const { scenarioId } = useVirtCapabilityDemo();
  const isLiveScenario = scenarioId === 'live';
  const { operatorDetailsMap } = useVirtualizationFeaturesContext();
  const { alternativeOperatorsById } = useVirtPlatformCapabilitiesAutopilot();
  const [searchQuery, setSearchQuery] = useState('');
  const [installFilter, setInstallFilter] = useState<AdvancedBundleInstallFilter>('all');

  const filteredItems = useMemo(
    () => filterAdvancedBundleInventoryItems(items, searchQuery, installFilter, t),
    [installFilter, items, searchQuery, t],
  );

  const filteredFeatureSummaries = useMemo(
    () =>
      getAdvancedBundleFeatureSummaries(
        filteredItems,
        operatorDetailsMap,
        isLiveScenario,
        t,
        alternativeOperatorsById,
      ),
    [alternativeOperatorsById, filteredItems, isLiveScenario, operatorDetailsMap, t],
  );

  return (
    <div className="virt-platform-bundle-install-choice__advanced">
      <CapabilityAdvancedBundlePickerToolbar
        featureCount={filteredItems.length}
        featureSummaries={filteredFeatureSummaries}
        installFilter={installFilter}
        onInstallFilterChange={setInstallFilter}
        onSearchChange={setSearchQuery}
        onSelectionChange={onSelectionChange}
        searchQuery={searchQuery}
        selection={selection}
      />
      <Divider className="virt-platform-bundle-install-choice__section-divider" />
      <CapabilityInventoryTable
        bundleSelection={selection}
        canManageAutopilot={canManageAutopilot}
        copyVariant={copyVariant}
        inventorySearch={searchQuery}
        items={filteredItems}
        onAllowAutopilot={onResumeEnforcement ?? (() => undefined)}
        onBundleSelectionChange={onSelectionChange}
        onRequestAssetOptOut={onRequestAssetOptOut}
        onRequestManualControl={onRequestManualControl}
        onRequestOperatorOptOut={onRequestOperatorOptOut}
        onRequestOperatorUninstall={onRequestOperatorUninstall}
        onRequestOptOut={onRequestManualControl ?? (() => undefined)}
        onRequestUninstallAll={onRequestUninstallAll}
        onRequestViewConfiguration={onRequestViewConfiguration}
        onRequestViewOperatorRecommendedSettings={onRequestViewOperatorRecommendedSettings}
        onResumeEnforcement={onResumeEnforcement}
      />
    </div>
  );
};

export default CapabilityAdvancedBundlePickerTable;
