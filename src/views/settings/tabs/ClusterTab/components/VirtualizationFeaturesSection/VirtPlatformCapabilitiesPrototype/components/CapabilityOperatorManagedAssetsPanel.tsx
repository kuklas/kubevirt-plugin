import React, { FC, useMemo, useState } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Content, ContentVariants } from '@patternfly/react-core';
import { Table, TableVariant, Tbody, Th, Thead, Tr } from '@patternfly/react-table';

import { ResolvedAutopilotAsset } from '../utils/autopilotAssetTypes';
import { CapabilityInventoryItem } from '../utils/types';

import AutopilotAssetConfigChangesModal, {
  AssetConfigViewTarget,
} from './AutopilotAssetConfigChangesModal';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityManagedAssetTableRow from './CapabilityManagedAssetTableRow';

type CapabilityOperatorManagedAssetsPanelProps = {
  assets: ResolvedAutopilotAsset[];
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  disabledAssets: Record<string, boolean>;
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onToggleAssetAutopilot: (assetName: string, enabled: boolean) => void;
  operatorAutopilotEnabled: boolean;
};

const CapabilityOperatorManagedAssetsPanel: FC<CapabilityOperatorManagedAssetsPanelProps> = ({
  assets,
  canManageAutopilot,
  capability,
  disabledAssets,
  onRequestAssetOptOut,
  onToggleAssetAutopilot,
  operatorAutopilotEnabled,
}) => {
  const { t } = useKubevirtTranslation();
  const [configViewTarget, setConfigViewTarget] = useState<AssetConfigViewTarget | null>(null);

  const perAssetOptOutEnabled = useMemo(
    () =>
      capability.installStatus === 'healthy' &&
      capability.autopilotEnabled &&
      operatorAutopilotEnabled,
    [capability.autopilotEnabled, capability.installStatus, operatorAutopilotEnabled],
  );

  if (assets.length === 0) {
    return (
      <Content
        className="virt-platform-capability-assets-panel__empty"
        component={ContentVariants.small}
      >
        {t('No autopilot managed assets for this operator.')}
      </Content>
    );
  }

  return (
    <>
      <Table
        aria-label={t('Managed assets')}
        className="virt-platform-capability-operator-assets-panel__table"
        variant={TableVariant.compact}
      >
        <Thead>
          <Tr>
            <Th className="virt-platform-capability-operator-assets-panel__asset-header">
              {t('Asset managed by autopilot')}
            </Th>
            <Th>{t('Status')}</Th>
            <Th>{t('Autopilot')}</Th>
            <Th screenReaderText={t('Actions')} />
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
