import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Td, Tr } from '@patternfly/react-table';

import { ResolvedAutopilotAsset } from '../utils/autopilotAssetTypes';
import { CapabilityInventoryItem } from '../utils/types';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import AutopilotAssetStatusLabel from './AutopilotAssetStatusLabel';
import CapabilityAssetActionsMenu from './CapabilityAssetActionsMenu';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';

type CapabilityManagedAssetTableRowProps = {
  asset: ResolvedAutopilotAsset;
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  disabledAssets: Record<string, boolean>;
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestViewConfigChanges: (target: AssetConfigViewTarget) => void;
  onToggleAssetAutopilot: (assetName: string, enabled: boolean) => void;
  operatorAutopilotEnabled: boolean;
  perAssetOptOutEnabled: boolean;
};

const CapabilityManagedAssetTableRow: FC<CapabilityManagedAssetTableRowProps> = ({
  asset,
  canManageAutopilot,
  capability,
  disabledAssets,
  onRequestAssetOptOut,
  onRequestViewConfigChanges,
  onToggleAssetAutopilot,
  operatorAutopilotEnabled,
  perAssetOptOutEnabled,
}) => {
  const { t } = useKubevirtTranslation();
  const isAssetOptedOut = Boolean(disabledAssets?.[asset.asset]);

  const autopilotCell = (() => {
    if (!perAssetOptOutEnabled) {
      return <span className="virt-platform-capability-assets-panel__empty">—</span>;
    }

    if (isAssetOptedOut) {
      return <span className="virt-platform-capability-table__action-muted">{t('Off')}</span>;
    }

    return <span>{t('On')}</span>;
  })();

  return (
    <Tr data-test={`virt-platform-asset-${asset.asset}`}>
      <Td className="virt-platform-cascade-table__expand-cell" />
      <Td className="virt-platform-cascade-table__name-cell" dataLabel={t('Configured object')}>
        <span className="virt-platform-cascade-table__name-indent--asset">{asset.asset}</span>
      </Td>
      <Td className="virt-platform-cascade-table__installed-cell" dataLabel={t('Status')}>
        <AutopilotAssetStatusLabel status={asset.status} />
      </Td>
      <Td className="virt-platform-cascade-table__management-cell" dataLabel={t('Autopilot')}>
        {autopilotCell}
      </Td>
      <Td className="virt-platform-capability-table__actions-cell" dataLabel={t('Actions')}>
        <CapabilityAssetActionsMenu
          asset={asset}
          canManageAutopilot={canManageAutopilot}
          capability={capability}
          copyVariant="autopilot"
          disabledAssets={disabledAssets}
          onRequestAssetOptOut={onRequestAssetOptOut}
          onRequestViewConfiguration={onRequestViewConfigChanges}
          onToggleAssetAutopilot={onToggleAssetAutopilot}
          operatorAutopilotEnabled={operatorAutopilotEnabled}
          perAssetManagementEnabled={perAssetOptOutEnabled}
        />
      </Td>
    </Tr>
  );
};

export default CapabilityManagedAssetTableRow;
