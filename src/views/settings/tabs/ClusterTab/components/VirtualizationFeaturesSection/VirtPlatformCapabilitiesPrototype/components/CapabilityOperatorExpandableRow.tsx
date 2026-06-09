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
import { getOperatorInstallLabelDisplay } from '../utils/getInstallStatusLabelDisplay';
import { getOperatorCatalogUrl } from '../utils/getOperatorCatalogUrl';
import { getOperatorManagedAssets } from '../utils/getOperatorManagedAssets';
import {
  getInventoryManagementColumnLabel,
  InventoryTableCopyVariant,
} from '../utils/inventoryTableCopyVariant';
import { resolveOperatorAutopilotEnabled } from '../utils/resolveOperatorAutopilotEnabled';
import { shouldShowOperatorSettings } from '../utils/shouldShowOperatorSettings';
import { CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';
import { useInstallPlatformBundle } from '../utils/useInstallPlatformBundle';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityInstallStatusLabel from './CapabilityInstallStatusLabel';
import CapabilityOperatorAutopilotCell from './CapabilityOperatorAutopilotCell';
import CapabilityOperatorEnforcementCell from './CapabilityOperatorEnforcementCell';
import CapabilityOperatorExpandedActionsMenu from './CapabilityOperatorExpandedActionsMenu';
import CapabilityOperatorExpandedContent from './CapabilityOperatorExpandedContent';
import CapabilityOperatorHelpIcon from './CapabilityOperatorHelpIcon';
import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';

type CapabilityOperatorExpandableRowProps = {
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  copyVariant?: InventoryTableCopyVariant;
  disabledAssets: Record<string, boolean>;
  disabledOperators?: Partial<Record<VirtualizationFeatureOperators, boolean>>;
  isExpanded: boolean;
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestOperatorOptOut: (target: OperatorAutopilotOptOutTarget) => void;
  onRequestOperatorUninstall: (target: OperatorUninstallTarget) => void;
  onRequestViewConfiguration?: (target: AssetConfigViewTarget) => void;
  onSetOperatorAlternativeSolution: (enabled: boolean) => void;
  onToggleAssetAutopilot: (assetName: string, enabled: boolean) => void;
  onToggleExpand: () => void;
  operatorRow: CapabilityOperatorRow;
  rowIndex: number;
};

const CapabilityOperatorExpandableRow: FC<CapabilityOperatorExpandableRowProps> = ({
  canManageAutopilot,
  capability,
  copyVariant = 'autopilot',
  disabledAssets,
  disabledOperators,
  isExpanded,
  onRequestAssetOptOut,
  onRequestOperatorOptOut,
  onRequestOperatorUninstall,
  onRequestViewConfiguration,
  onSetOperatorAlternativeSolution,
  onToggleAssetAutopilot,
  onToggleExpand,
  operatorRow,
  rowIndex,
}) => {
  const { t } = useKubevirtTranslation();
  const isEnforcementCopy = copyVariant === 'enforcement';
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
  const showOperatorSettings = shouldShowOperatorSettings(
    operatorRow.operatorName,
    operatorRow.status,
    capability,
    operatorAutopilotEnabled,
  );
  const isExpandable = hasManagedAssets || showOperatorSettings;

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

  const installLabelDisplay = useMemo(
    () => getOperatorInstallLabelDisplay(operatorRow, t),
    [operatorRow, t],
  );

  const installLink = (() => {
    if (operatorRow.status !== 'missing' || operatorRow.usingAlternativeSolution) {
      return null;
    }

    if (!canInstallOperatorsLoaded || !canInstallOperators) {
      return null;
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
        {isExpandable ? (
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
          <Flex alignItems={{ default: 'alignItemsCenter' }} gap={{ default: 'gapSm' }}>
            <FlexItem className="virt-platform-capability-operators-panel__operator-name">
              {operatorRow.label}
            </FlexItem>
            <FlexItem shrink={{ default: 'shrink' }}>
              <CapabilityOperatorHelpIcon operatorName={operatorRow.operatorName} />
            </FlexItem>
          </Flex>
        </Td>
        <Td dataLabel={t('Installed')}>
          <Flex
            alignItems={{ default: 'alignItemsCenter' }}
            className="virt-platform-capability-table__row-inline"
            gap={{ default: 'gapSm' }}
          >
            <FlexItem>
              <CapabilityInstallStatusLabel display={installLabelDisplay} />
            </FlexItem>
            {installLink && <FlexItem>{installLink}</FlexItem>}
          </Flex>
        </Td>
        <Td dataLabel={getInventoryManagementColumnLabel(copyVariant, t)}>
          {isEnforcementCopy ? (
            <CapabilityOperatorEnforcementCell capability={capability} operatorRow={operatorRow} />
          ) : (
            <CapabilityOperatorAutopilotCell
              canManageAutopilot={canManageAutopilot}
              capability={capability}
              disabledAssets={disabledAssets}
              onRequestOperatorOptOut={onRequestOperatorOptOut}
              operatorRow={operatorRow}
            />
          )}
        </Td>
        <Td dataLabel={t('Actions')}>
          <CapabilityOperatorExpandedActionsMenu
            canManageAutopilot={canManageAutopilot}
            capability={capability}
            onRequestUninstall={onRequestOperatorUninstall}
            onSetOperatorAlternativeSolution={onSetOperatorAlternativeSolution}
            operatorLabel={operatorRow.label}
            operatorName={operatorRow.operatorName}
            operatorRow={operatorRow}
            operatorStatus={operatorRow.status}
          />
        </Td>
      </Tr>
      {isExpandable && (
        <Tr isExpanded={isExpanded}>
          <Td colSpan={5} noPadding>
            <ExpandableRowContent>
              <CapabilityOperatorExpandedContent
                assets={managedAssets}
                canManageAutopilot={canManageAutopilot}
                capability={capability}
                copyVariant={copyVariant}
                disabledAssets={disabledAssets}
                onRequestAssetOptOut={onRequestAssetOptOut}
                onRequestViewConfiguration={onRequestViewConfiguration}
                onToggleAssetAutopilot={onToggleAssetAutopilot}
                operatorAutopilotEnabled={operatorAutopilotEnabled}
                operatorRow={operatorRow}
              />
            </ExpandableRowContent>
          </Td>
        </Tr>
      )}
    </Tbody>
  );
};

export default CapabilityOperatorExpandableRow;
