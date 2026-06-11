import React, { FC } from 'react';

import { Stack, StackItem } from '@patternfly/react-core';

import { AdvancedBundleSelection } from '../utils/advancedBundleSelection';
import { InventoryTableCopyVariant } from '../utils/inventoryTableCopyVariant';
import { CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityOperatorIssueLinks from './CapabilityOperatorIssueLinks';
import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';
import CapabilityOperatorsExpandedSection from './CapabilityOperatorsExpandedSection';

type CapabilityAssetsExpandedPanelProps = {
  bundleSelection?: AdvancedBundleSelection;
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  copyVariant?: InventoryTableCopyVariant;
  disabledAssets: Record<string, boolean>;
  inventorySearch?: string;
  onBundleSelectionChange?: (selection: AdvancedBundleSelection) => void;
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestOperatorOptOut: (target: OperatorAutopilotOptOutTarget) => void;
  onRequestOperatorUninstall: (target: OperatorUninstallTarget) => void;
  onRequestViewConfiguration?: (target: AssetConfigViewTarget) => void;
  onToggleAssetAutopilot: (assetName: string, enabled: boolean) => void;
};

const CapabilityAssetsExpandedPanel: FC<CapabilityAssetsExpandedPanelProps> = ({
  bundleSelection,
  canManageAutopilot,
  capability,
  copyVariant = 'autopilot',
  disabledAssets,
  inventorySearch = '',
  onBundleSelectionChange,
  onRequestAssetOptOut,
  onRequestOperatorOptOut,
  onRequestOperatorUninstall,
  onRequestViewConfiguration,
  onToggleAssetAutopilot,
}) => {
  const showIssueLinks =
    capability.installStatus === 'degraded' || capability.installStatus === 'installing';

  return (
    <div className="virt-platform-capability-assets-panel">
      <Stack hasGutter>
        <StackItem>
          <CapabilityOperatorsExpandedSection
            bundleSelection={bundleSelection}
            canManageAutopilot={canManageAutopilot}
            capability={capability}
            copyVariant={copyVariant}
            disabledAssets={disabledAssets}
            inventorySearch={inventorySearch}
            onBundleSelectionChange={onBundleSelectionChange}
            onRequestAssetOptOut={onRequestAssetOptOut}
            onRequestOperatorOptOut={onRequestOperatorOptOut}
            onRequestOperatorUninstall={onRequestOperatorUninstall}
            onRequestViewConfiguration={onRequestViewConfiguration}
            onToggleAssetAutopilot={onToggleAssetAutopilot}
          />
        </StackItem>
        {showIssueLinks && (
          <StackItem>
            <CapabilityOperatorIssueLinks capability={capability} compact />
          </StackItem>
        )}
      </Stack>
    </div>
  );
};

export default CapabilityAssetsExpandedPanel;
