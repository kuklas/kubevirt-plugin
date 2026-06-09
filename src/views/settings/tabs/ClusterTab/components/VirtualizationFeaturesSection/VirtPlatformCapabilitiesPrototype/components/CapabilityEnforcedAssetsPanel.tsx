import React, { FC, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Content, ContentVariants } from '@patternfly/react-core';
import { Table, TableVariant, Tbody, Th, Thead, Tr } from '@patternfly/react-table';

import { ResolvedAutopilotAsset } from '../utils/autopilotAssetTypes';
import { isPerAssetManagementEnabled } from '../utils/isPerAssetManagementEnabled';
import { CapabilityInstallStatus, CapabilityInventoryItem } from '../utils/types';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityCascadeTableColGroup from './CapabilityCascadeTableColGroup';
import EnforcedAssetTableRow from './EnforcedAssetTableRow';

type CapabilityEnforcedAssetsPanelProps = {
  assets: ResolvedAutopilotAsset[];
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  disabledAssets: Record<string, boolean>;
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestViewConfiguration: (target: AssetConfigViewTarget) => void;
  onToggleAssetAutopilot: (assetName: string, enabled: boolean) => void;
  operatorAutopilotEnabled: boolean;
  operatorInstallStatus: CapabilityInstallStatus;
};

const CapabilityEnforcedAssetsPanel: FC<CapabilityEnforcedAssetsPanelProps> = ({
  assets,
  canManageAutopilot,
  capability,
  disabledAssets,
  onRequestAssetOptOut,
  onRequestViewConfiguration,
  onToggleAssetAutopilot,
  operatorAutopilotEnabled,
  operatorInstallStatus,
}) => {
  const { t } = useKubevirtTranslation();
  const perAssetManagementEnabled = useMemo(
    () => isPerAssetManagementEnabled(capability, operatorAutopilotEnabled, operatorInstallStatus),
    [capability, operatorAutopilotEnabled, operatorInstallStatus],
  );

  if (assets.length === 0) {
    return (
      <Content
        className="virt-platform-capability-assets-panel__empty"
        component={ContentVariants.small}
      >
        {t('No configured objects for this operator.')}
      </Content>
    );
  }

  return (
    <Table
      aria-label={t('Configured objects')}
      className="virt-platform-capability-operator-assets-panel__table"
      variant={TableVariant.compact}
    >
      <CapabilityCascadeTableColGroup />
      <Thead>
        <Tr>
          <Th className="virt-platform-cascade-table__expand-cell" />
          <Th className="virt-platform-cascade-table__name-cell">
            <span className="virt-platform-cascade-table__name-indent--asset">
              {t('Configured object')}
            </span>
          </Th>
          <Th
            className="virt-platform-cascade-table__installed-cell"
            screenReaderText={t('Installed')}
          />
          <Th className="virt-platform-cascade-table__management-cell">{t('Status')}</Th>
          <Th
            className="virt-platform-cascade-table__actions-cell"
            screenReaderText={t('Actions')}
          />
        </Tr>
      </Thead>
      <Tbody>
        {assets.map((asset) => (
          <EnforcedAssetTableRow
            asset={asset}
            canManageAutopilot={canManageAutopilot}
            capability={capability}
            disabledAssets={disabledAssets}
            key={asset.asset}
            onRequestAssetOptOut={onRequestAssetOptOut}
            onRequestViewConfiguration={onRequestViewConfiguration}
            onToggleAssetAutopilot={onToggleAssetAutopilot}
            operatorAutopilotEnabled={operatorAutopilotEnabled}
            perAssetManagementEnabled={perAssetManagementEnabled}
          />
        ))}
      </Tbody>
    </Table>
  );
};

export default CapabilityEnforcedAssetsPanel;
