import React, { FC } from 'react';

import { ResolvedAutopilotAsset } from '../utils/autopilotAssetTypes';
import { CapabilityOperatorRow } from '../utils/getCapabilityOperatorOverview';
import { InventoryTableCopyVariant } from '../utils/inventoryTableCopyVariant';
import { shouldShowOperatorSettings } from '../utils/shouldShowOperatorSettings';
import { CapabilityInventoryItem } from '../utils/types';

import CapabilityOperatorSettingsSection from './operatorSettings/CapabilityOperatorSettingsSection';
import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityEnforcedAssetsPanel from './CapabilityEnforcedAssetsPanel';
import CapabilityOperatorManagedAssetsPanel from './CapabilityOperatorManagedAssetsPanel';

type CapabilityOperatorExpandedContentProps = {
  assets: ResolvedAutopilotAsset[];
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  copyVariant: InventoryTableCopyVariant;
  disabledAssets: Record<string, boolean>;
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestViewConfiguration?: (target: AssetConfigViewTarget) => void;
  onToggleAssetAutopilot: (assetName: string, enabled: boolean) => void;
  operatorAutopilotEnabled: boolean;
  operatorRow: CapabilityOperatorRow;
};

const CapabilityOperatorExpandedContent: FC<CapabilityOperatorExpandedContentProps> = ({
  assets,
  canManageAutopilot,
  capability,
  copyVariant,
  disabledAssets,
  onRequestAssetOptOut,
  onRequestViewConfiguration,
  onToggleAssetAutopilot,
  operatorAutopilotEnabled,
  operatorRow,
}) => {
  const isEnforcementCopy = copyVariant === 'enforcement';
  const hasManagedAssets = assets.length > 0;
  const showOperatorSettings = shouldShowOperatorSettings(
    operatorRow.operatorName,
    operatorRow.status,
    capability,
    operatorAutopilotEnabled,
  );

  return (
    <>
      {hasManagedAssets &&
        (isEnforcementCopy && onRequestViewConfiguration ? (
          <CapabilityEnforcedAssetsPanel
            assets={assets}
            canManageAutopilot={canManageAutopilot}
            capability={capability}
            disabledAssets={disabledAssets}
            onRequestAssetOptOut={onRequestAssetOptOut}
            onRequestViewConfiguration={onRequestViewConfiguration}
            onToggleAssetAutopilot={onToggleAssetAutopilot}
            operatorAutopilotEnabled={operatorAutopilotEnabled}
            operatorInstallStatus={operatorRow.status}
          />
        ) : (
          <CapabilityOperatorManagedAssetsPanel
            assets={assets}
            canManageAutopilot={canManageAutopilot}
            capability={capability}
            disabledAssets={disabledAssets}
            onRequestAssetOptOut={onRequestAssetOptOut}
            onToggleAssetAutopilot={onToggleAssetAutopilot}
            operatorAutopilotEnabled={operatorAutopilotEnabled}
            operatorInstallStatus={operatorRow.status}
          />
        ))}
      {showOperatorSettings && (
        <CapabilityOperatorSettingsSection
          operatorName={operatorRow.operatorName}
          operatorStatus={operatorRow.status}
          showDivider={hasManagedAssets}
        />
      )}
    </>
  );
};

export default CapabilityOperatorExpandedContent;
