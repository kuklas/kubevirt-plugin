import React, { FC } from 'react';

import { AdvancedBundleSelection } from '../utils/advancedBundleSelection';
import { InventoryTableCopyVariant } from '../utils/inventoryTableCopyVariant';
import { CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';
import { OperatorRecommendedSettingsViewTarget } from './CapabilityOperatorRecommendedSettingsModal';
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
  onRequestViewOperatorRecommendedSettings?: (
    target: OperatorRecommendedSettingsViewTarget,
  ) => void;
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
  onRequestViewOperatorRecommendedSettings,
  onToggleAssetAutopilot,
}) => (
  <div className="virt-platform-capability-assets-panel">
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
      onRequestViewOperatorRecommendedSettings={onRequestViewOperatorRecommendedSettings}
      onToggleAssetAutopilot={onToggleAssetAutopilot}
    />
  </div>
);

export default CapabilityAssetsExpandedPanel;
