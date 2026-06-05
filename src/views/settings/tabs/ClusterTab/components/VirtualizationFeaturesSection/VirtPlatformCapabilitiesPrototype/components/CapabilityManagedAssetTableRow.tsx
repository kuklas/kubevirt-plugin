import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Button, ButtonVariant } from '@patternfly/react-core';
import { Td, Tr } from '@patternfly/react-table';

import { ResolvedAutopilotAsset } from '../utils/autopilotAssetTypes';
import { CapabilityInventoryItem } from '../utils/types';

import AutopilotAssetActionsMenu from './AutopilotAssetActionsMenu';
import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import AutopilotAssetStatusLabel from './AutopilotAssetStatusLabel';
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

  const configViewTarget: AssetConfigViewTarget = {
    asset,
    capability,
    operatorAutopilotEnabled,
  };

  const autopilotCell = (() => {
    if (!perAssetOptOutEnabled) {
      return <span className="virt-platform-capability-assets-panel__empty">—</span>;
    }

    if (!canManageAutopilot) {
      return <span className="virt-platform-capability-table__action-muted">—</span>;
    }

    if (isAssetOptedOut) {
      return (
        <Button
          onClick={() => onToggleAssetAutopilot(asset.asset, true)}
          variant={ButtonVariant.link}
        >
          {t('Allow autopilot')}
        </Button>
      );
    }

    return (
      <Button
        onClick={() => onRequestAssetOptOut({ asset, capability })}
        variant={ButtonVariant.link}
      >
        {t('Opt out of autopilot')}
      </Button>
    );
  })();

  return (
    <Tr data-test={`virt-platform-asset-${asset.asset}`}>
      <Td
        className="virt-platform-capability-operator-assets-panel__asset-cell"
        dataLabel={t('Asset managed by autopilot')}
      >
        {asset.asset}
      </Td>
      <Td dataLabel={t('Status')}>
        <AutopilotAssetStatusLabel status={asset.status} />
      </Td>
      <Td dataLabel={t('Autopilot')}>{autopilotCell}</Td>
      <Td className="virt-platform-capability-table__actions-cell" dataLabel={t('Actions')}>
        <AutopilotAssetActionsMenu
          asset={asset}
          onRequestViewConfigChanges={onRequestViewConfigChanges}
          target={configViewTarget}
        />
      </Td>
    </Tr>
  );
};

export default CapabilityManagedAssetTableRow;
