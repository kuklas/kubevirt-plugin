import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Td, Tr } from '@patternfly/react-table';

import { ResolvedAutopilotAsset } from '../utils/autopilotAssetTypes';
import { CapabilityInventoryItem } from '../utils/types';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import CapabilityAssetActionsMenu from './CapabilityAssetActionsMenu';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import EnforcedAssetStatusLabel from './EnforcedAssetStatusLabel';

type EnforcedAssetTableRowProps = {
  asset: ResolvedAutopilotAsset;
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  disabledAssets: Record<string, boolean>;
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestViewConfiguration: (target: AssetConfigViewTarget) => void;
  onToggleAssetAutopilot: (assetName: string, enabled: boolean) => void;
  operatorAutopilotEnabled: boolean;
  perAssetManagementEnabled: boolean;
};

const EnforcedAssetTableRow: FC<EnforcedAssetTableRowProps> = ({
  asset,
  canManageAutopilot,
  capability,
  disabledAssets,
  onRequestAssetOptOut,
  onRequestViewConfiguration,
  onToggleAssetAutopilot,
  operatorAutopilotEnabled,
  perAssetManagementEnabled,
}) => {
  const { t } = useKubevirtTranslation();

  return (
    <Tr data-test={`virt-platform-asset-${asset.asset}`}>
      <Td
        className="virt-platform-capability-operator-assets-panel__asset-cell"
        dataLabel={t('Configured object')}
      >
        {asset.asset}
      </Td>
      <Td dataLabel={t('Status')}>
        <EnforcedAssetStatusLabel status={asset.status} />
      </Td>
      <Td className="virt-platform-capability-table__actions-cell" dataLabel={t('Actions')}>
        <CapabilityAssetActionsMenu
          asset={asset}
          canManageAutopilot={canManageAutopilot}
          capability={capability}
          copyVariant="enforcement"
          disabledAssets={disabledAssets}
          onRequestAssetOptOut={onRequestAssetOptOut}
          onRequestViewConfiguration={onRequestViewConfiguration}
          onToggleAssetAutopilot={onToggleAssetAutopilot}
          operatorAutopilotEnabled={operatorAutopilotEnabled}
          perAssetManagementEnabled={perAssetManagementEnabled}
        />
      </Td>
    </Tr>
  );
};

export default EnforcedAssetTableRow;
