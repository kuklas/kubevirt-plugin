import React, { FC, useCallback, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { useActiveNamespace } from '@openshift-console/dynamic-plugin-sdk';
import { Button, ButtonVariant, Flex, FlexItem } from '@patternfly/react-core';
import { ExpandableRowContent, Tbody, Td, Tr } from '@patternfly/react-table';
import SettingsLink from '@settings/context/SettingsLink';
import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { buildOperatorsToInstall } from '../utils/buildOperatorsToInstall';
import { CapabilityOperatorRow } from '../utils/getCapabilityOperatorOverview';
import { getOperatorCatalogUrl } from '../utils/getOperatorCatalogUrl';
import { getOperatorManagedAssets } from '../utils/getOperatorManagedAssets';
import { resolveOperatorAutopilotEnabled } from '../utils/resolveOperatorAutopilotEnabled';
import { CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';
import { useInstallPlatformBundle } from '../utils/useInstallPlatformBundle';

import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityOperatorAutopilotCell from './CapabilityOperatorAutopilotCell';
import CapabilityOperatorExpandedActionsMenu from './CapabilityOperatorExpandedActionsMenu';
import CapabilityOperatorManagedAssetsPanel from './CapabilityOperatorManagedAssetsPanel';
import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';
import CapabilityStatusLabel from './CapabilityStatusLabel';
import InsufficientPermissionsTooltip from './InsufficientPermissionsTooltip';

type CapabilityOperatorExpandableRowProps = {
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  disabledAssets: Record<string, boolean>;
  disabledOperators?: Partial<Record<VirtualizationFeatureOperators, boolean>>;
  isExpanded: boolean;
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestOperatorOptOut: (target: OperatorAutopilotOptOutTarget) => void;
  onRequestOperatorUninstall: (target: OperatorUninstallTarget) => void;
  onToggleAssetAutopilot: (assetName: string, enabled: boolean) => void;
  onToggleExpand: () => void;
  operatorRow: CapabilityOperatorRow;
  rowIndex: number;
};

const CapabilityOperatorExpandableRow: FC<CapabilityOperatorExpandableRowProps> = ({
  canManageAutopilot,
  capability,
  disabledAssets,
  disabledOperators,
  isExpanded,
  onRequestAssetOptOut,
  onRequestOperatorOptOut,
  onRequestOperatorUninstall,
  onToggleAssetAutopilot,
  onToggleExpand,
  operatorRow,
  rowIndex,
}) => {
  const { t } = useKubevirtTranslation();
  const [activeNamespace] = useActiveNamespace();
  const { scenarioId } = useVirtCapabilityDemo();
  const isLiveScenario = scenarioId === 'live';
  const { operatorDetailsMap, operatorItemsMap } = useVirtualizationFeaturesContext();
  const { canInstallOperators, canInstallOperatorsLoaded, installBundle } =
    useInstallPlatformBundle();

  const operatorAutopilotEnabled = resolveOperatorAutopilotEnabled(
    capability,
    operatorRow.operatorName,
    disabledOperators,
  );

  const managedAssets = useMemo(
    () =>
      getOperatorManagedAssets(
        capability,
        operatorRow.operatorName,
        disabledAssets,
        disabledOperators,
      ),
    [capability, disabledAssets, disabledOperators, operatorRow.operatorName],
  );

  const hasManagedAssets = managedAssets.length > 0;

  const catalogUrl = useMemo(
    () =>
      getOperatorCatalogUrl(
        operatorRow.operatorName,
        operatorDetailsMap,
        operatorItemsMap,
        activeNamespace,
      ),
    [activeNamespace, operatorDetailsMap, operatorItemsMap, operatorRow.operatorName],
  );

  const hasInstallablePackage = Boolean(operatorItemsMap?.[operatorRow.operatorName]?.[0]);

  const handleInstall = useCallback(() => {
    installBundle(buildOperatorsToInstall([operatorRow.operatorName]));
  }, [installBundle, operatorRow.operatorName]);

  const installAction = (() => {
    if (operatorRow.status !== 'missing') {
      return null;
    }

    if (!canInstallOperatorsLoaded) {
      return <span className="virt-platform-capability-table__action-muted">—</span>;
    }

    if (!canInstallOperators) {
      return (
        <InsufficientPermissionsTooltip showTooltip>
          <span className="virt-platform-capability-table__action-muted">—</span>
        </InsufficientPermissionsTooltip>
      );
    }

    if (isLiveScenario && hasInstallablePackage) {
      return (
        <Button onClick={handleInstall} variant={ButtonVariant.link}>
          {t('Install')}
        </Button>
      );
    }

    return (
      <SettingsLink isInline to={catalogUrl}>
        {t('Install')}
      </SettingsLink>
    );
  })();

  return (
    <Tbody isExpanded={isExpanded}>
      <Tr data-test={`virt-platform-operator-row-${operatorRow.operatorName}`}>
        {hasManagedAssets ? (
          <Td
            expand={{
              expandId: `operator-${operatorRow.operatorName}`,
              isExpanded,
              onToggle: onToggleExpand,
              rowIndex,
            }}
          />
        ) : (
          <Td />
        )}
        <Td
          className="virt-platform-capability-operators-panel__operator-cell"
          dataLabel={t('Operator')}
        >
          {operatorRow.label}
        </Td>
        <Td dataLabel={t('Status')}>
          <CapabilityStatusLabel status={operatorRow.status} />
        </Td>
        <Td dataLabel={t('Autopilot')}>
          <CapabilityOperatorAutopilotCell
            canManageAutopilot={canManageAutopilot}
            capability={capability}
            disabledAssets={disabledAssets}
            onRequestOperatorOptOut={onRequestOperatorOptOut}
            operatorRow={operatorRow}
          />
        </Td>
        <Td dataLabel={t('Actions')}>
          <Flex alignItems={{ default: 'alignItemsCenter' }} gap={{ default: 'gapSm' }}>
            {installAction && <FlexItem>{installAction}</FlexItem>}
            <FlexItem>
              <CapabilityOperatorExpandedActionsMenu
                capability={capability}
                onRequestUninstall={onRequestOperatorUninstall}
                operatorLabel={operatorRow.label}
                operatorName={operatorRow.operatorName}
                operatorStatus={operatorRow.status}
              />
            </FlexItem>
          </Flex>
        </Td>
      </Tr>
      {hasManagedAssets && (
        <Tr isExpanded={isExpanded}>
          <Td colSpan={5} noPadding>
            <ExpandableRowContent>
              <CapabilityOperatorManagedAssetsPanel
                assets={managedAssets}
                canManageAutopilot={canManageAutopilot}
                capability={capability}
                disabledAssets={disabledAssets}
                onRequestAssetOptOut={onRequestAssetOptOut}
                onToggleAssetAutopilot={onToggleAssetAutopilot}
                operatorAutopilotEnabled={operatorAutopilotEnabled}
              />
            </ExpandableRowContent>
          </Td>
        </Tr>
      )}
    </Tbody>
  );
};

export default CapabilityOperatorExpandableRow;
