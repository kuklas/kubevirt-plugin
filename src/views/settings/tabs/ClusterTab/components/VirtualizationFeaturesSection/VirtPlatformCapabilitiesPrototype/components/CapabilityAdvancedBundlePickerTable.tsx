import React, { FC, useMemo, useState } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Card, CardBody } from '@patternfly/react-core';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import { AdvancedBundleSelection } from '../utils/advancedBundleSelection';
import {
  AdvancedBundleInstallFilter,
  filterAdvancedBundleInventoryItems,
} from '../utils/filterAdvancedBundleInventoryItems';
import { getAdvancedBundleFeatureSummaries } from '../utils/getBundleFeatureSummaries';
import { CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';

import CapabilityAdvancedBundlePickerToolbar from './CapabilityAdvancedBundlePickerToolbar';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityInventoryTable from './CapabilityInventoryTable';
import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';

type CapabilityAdvancedBundlePickerTableProps = {
  canManageAutopilot: boolean;
  items: CapabilityInventoryItem[];
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestOperatorOptOut: (target: OperatorAutopilotOptOutTarget) => void;
  onRequestOperatorUninstall: (target: OperatorUninstallTarget) => void;
  onRequestUninstallAll: (capability: CapabilityInventoryItem) => void;
  onSelectionChange: (selection: AdvancedBundleSelection) => void;
  selection: AdvancedBundleSelection;
};

const CapabilityAdvancedBundlePickerTable: FC<CapabilityAdvancedBundlePickerTableProps> = ({
  canManageAutopilot,
  items,
  onRequestAssetOptOut,
  onRequestOperatorOptOut,
  onRequestOperatorUninstall,
  onRequestUninstallAll,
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
    <Card className="virt-platform-bundle-install-choice__section-card" isPlain>
      <CardBody className="virt-platform-bundle-install-choice__section-body">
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
        <CapabilityInventoryTable
          bundleSelection={selection}
          canManageAutopilot={canManageAutopilot}
          copyVariant="operators-only"
          inventorySearch={searchQuery}
          items={filteredItems}
          onAllowAutopilot={() => undefined}
          onBundleSelectionChange={onSelectionChange}
          onRequestAssetOptOut={onRequestAssetOptOut}
          onRequestOperatorOptOut={onRequestOperatorOptOut}
          onRequestOperatorUninstall={onRequestOperatorUninstall}
          onRequestOptOut={() => undefined}
          onRequestUninstallAll={onRequestUninstallAll}
        />
      </CardBody>
    </Card>
  );
};

export default CapabilityAdvancedBundlePickerTable;
