import React, { FC, useMemo, useState } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Content, ContentVariants } from '@patternfly/react-core';
import { Table, TableVariant, Tbody, Th, Thead, Tr } from '@patternfly/react-table';

import { ResolvedAutopilotAsset } from '../utils/autopilotAssetTypes';
import { isPerAssetManagementEnabled } from '../utils/isPerAssetManagementEnabled';
import { CapabilityInstallStatus, CapabilityInventoryItem } from '../utils/types';

import AutopilotAssetConfigChangesModal, {
  AssetConfigViewTarget,
} from './AutopilotAssetConfigChangesModal';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityCascadeTableColGroup from './CapabilityCascadeTableColGroup';
import CapabilityManagedAssetTableRow from './CapabilityManagedAssetTableRow';

type CapabilityOperatorManagedAssetsPanelProps = {
  assets: ResolvedAutopilotAsset[];
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  disabledAssets: Record<string, boolean>;
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onToggleAssetAutopilot: (assetName: string, enabled: boolean) => void;
  operatorAutopilotEnabled: boolean;
  operatorInstallStatus: CapabilityInstallStatus;
};

const CapabilityOperatorManagedAssetsPanel: FC<CapabilityOperatorManagedAssetsPanelProps> = ({
  assets,
  canManageAutopilot,
  capability,
  disabledAssets,
  onRequestAssetOptOut,
  onToggleAssetAutopilot,
  operatorAutopilotEnabled,
  operatorInstallStatus,
}) => {
  const { t } = useKubevirtTranslation();
  const [configViewTarget, setConfigViewTarget] = useState<AssetConfigViewTarget | null>(null);

  const perAssetOptOutEnabled = useMemo(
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
    <>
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
            <Th className="virt-platform-cascade-table__installed-cell">{t('Status')}</Th>
            <Th className="virt-platform-cascade-table__management-cell">{t('Autopilot')}</Th>
            <Th
              className="virt-platform-cascade-table__actions-cell"
              screenReaderText={t('Actions')}
            />
          </Tr>
        </Thead>
        <Tbody>
          {assets.map((asset) => (
            <CapabilityManagedAssetTableRow
              asset={asset}
              canManageAutopilot={canManageAutopilot}
              capability={capability}
              disabledAssets={disabledAssets}
              key={asset.asset}
              onRequestAssetOptOut={onRequestAssetOptOut}
              onRequestViewConfigChanges={setConfigViewTarget}
              onToggleAssetAutopilot={onToggleAssetAutopilot}
              operatorAutopilotEnabled={operatorAutopilotEnabled}
              perAssetOptOutEnabled={perAssetOptOutEnabled}
            />
          ))}
        </Tbody>
      </Table>
      <AutopilotAssetConfigChangesModal
        disabledAssets={disabledAssets}
        isOpen={configViewTarget !== null}
        onClose={() => setConfigViewTarget(null)}
        target={configViewTarget}
      />
    </>
  );
};

export default CapabilityOperatorManagedAssetsPanel;
