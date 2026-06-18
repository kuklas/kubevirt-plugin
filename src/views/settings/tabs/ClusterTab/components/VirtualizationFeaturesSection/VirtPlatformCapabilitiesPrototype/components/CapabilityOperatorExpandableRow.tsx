import React, { FC, useCallback, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { useActiveNamespace } from '@openshift-console/dynamic-plugin-sdk';
import { Button, ButtonVariant, Checkbox, Flex, FlexItem } from '@patternfly/react-core';
import { ExpandableRowContent, Tbody, Td, Tr } from '@patternfly/react-table';
import SettingsLink from '@settings/context/SettingsLink';
import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import {
  AdvancedBundleSelection,
  isOperatorSelectableForBundleInstall,
  setOperatorSelection,
} from '../utils/advancedBundleSelection';
import { buildOperatorsToInstall } from '../utils/buildOperatorsToInstall';
import { CapabilityOperatorRow } from '../utils/getCapabilityOperatorOverview';
import { getOperatorConfigurationModeDisplay } from '../utils/getConfigurationModeDisplay';
import { getOperatorInstallLabelDisplay } from '../utils/getInstallStatusLabelDisplay';
import { getOperatorCatalogUrl } from '../utils/getOperatorCatalogUrl';
import { getOperatorEcosystemStatusDisplay } from '../utils/getOperatorEcosystemStatusDisplay';
import {
  getOperatorLifecycleDisplay,
  getOperatorUpdatePlanLabel,
} from '../utils/getOperatorLifecycleDisplay';
import { getOperatorManagedAssets } from '../utils/getOperatorManagedAssets';
import {
  getInventoryManagementColumnLabel,
  getOperatorTableColumnCount,
  InventoryTableCopyVariant,
  isOperatorsOnlyCopyVariant,
  showsOperatorManagementColumn,
  usesRecommendedConfigurationColumn,
} from '../utils/inventoryTableCopyVariant';
import { resolveOperatorAutopilotEnabled } from '../utils/resolveOperatorAutopilotEnabled';
import { shouldShowOperatorSettings } from '../utils/shouldShowOperatorSettings';
import { CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';
import { useInstallPlatformBundle } from '../utils/useInstallPlatformBundle';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityInstallStatusText from './CapabilityInstallStatusText';
import CapabilityOperatorAutopilotCell from './CapabilityOperatorAutopilotCell';
import CapabilityOperatorEnforcementCell from './CapabilityOperatorEnforcementCell';
import CapabilityOperatorExpandedActionsMenu from './CapabilityOperatorExpandedActionsMenu';
import CapabilityOperatorExpandedContent from './CapabilityOperatorExpandedContent';
import CapabilityOperatorHelpIcon from './CapabilityOperatorHelpIcon';
import CapabilityOperatorInstallChoiceActionsMenu from './CapabilityOperatorInstallChoiceActionsMenu';
import CapabilityOperatorLifecycleStatusLabel from './CapabilityOperatorLifecycleStatusLabel';
import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';
import CapabilityOperatorRecommendedConfigurationCell from './CapabilityOperatorRecommendedConfigurationCell';
import { OperatorRecommendedSettingsViewTarget } from './CapabilityOperatorRecommendedSettingsModal';
import ConfigurationModeCell from './ConfigurationModeCell';
import DisconnectedCatalogInstallTooltip from './DisconnectedCatalogInstallTooltip';
import EcosystemStatusLabel from './EcosystemStatusLabel';

type CapabilityOperatorExpandableRowProps = {
  bundleSelection?: AdvancedBundleSelection;
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  copyVariant?: InventoryTableCopyVariant;
  disabledAssets: Record<string, boolean>;
  disabledOperators?: Partial<Record<VirtualizationFeatureOperators, boolean>>;
  isExpanded: boolean;
  isInstallChoiceOperatorPicker?: boolean;
  onBundleSelectionChange?: (selection: AdvancedBundleSelection) => void;
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestOperatorOptOut: (target: OperatorAutopilotOptOutTarget) => void;
  onRequestOperatorUninstall: (target: OperatorUninstallTarget) => void;
  onRequestViewConfiguration?: (target: AssetConfigViewTarget) => void;
  onRequestViewOperatorRecommendedSettings?: (
    target: OperatorRecommendedSettingsViewTarget,
  ) => void;
  onSetOperatorAlternativeSolution: (enabled: boolean) => void;
  onToggleAssetAutopilot: (assetName: string, enabled: boolean) => void;
  onToggleExpand: () => void;
  operatorRow: CapabilityOperatorRow;
  rowIndex: number;
};

const CapabilityOperatorExpandableRow: FC<CapabilityOperatorExpandableRowProps> = ({
  bundleSelection,
  canManageAutopilot,
  capability,
  copyVariant = 'autopilot',
  disabledAssets,
  disabledOperators,
  isExpanded,
  isInstallChoiceOperatorPicker = false,
  onBundleSelectionChange,
  onRequestAssetOptOut,
  onRequestOperatorOptOut,
  onRequestOperatorUninstall,
  onRequestViewConfiguration,
  onRequestViewOperatorRecommendedSettings,
  onSetOperatorAlternativeSolution,
  onToggleAssetAutopilot,
  onToggleExpand,
  operatorRow,
  rowIndex,
}) => {
  const { t } = useKubevirtTranslation();
  const {
    activeScenario,
    isDisconnectedPreflightComplete,
    layoutVariantId,
    requiresDisconnectedPreflight,
    scenarioId,
  } = useVirtCapabilityDemo();
  const isEnforcementCopy = copyVariant === 'enforcement';
  const isOperatorsOnlyCopy = isOperatorsOnlyCopyVariant(copyVariant);
  const showManagementColumn = showsOperatorManagementColumn(copyVariant, layoutVariantId);
  const showRecommendedConfigurationColumn = usesRecommendedConfigurationColumn(
    copyVariant,
    layoutVariantId,
  );
  const operatorTableColumnCount = isInstallChoiceOperatorPicker
    ? 5
    : getOperatorTableColumnCount(copyVariant, layoutVariantId);
  const showBundleSelection = Boolean(bundleSelection && onBundleSelectionChange);
  const totalOperatorColumnCount = operatorTableColumnCount + (showBundleSelection ? 1 : 0);
  const [activeNamespace] = useActiveNamespace();
  const isLiveScenario = scenarioId === 'live';
  const isBundleInstallBlocked = requiresDisconnectedPreflight && !isDisconnectedPreflightComplete;
  const { operatorDetailsMap, operatorItemsMap } = useVirtualizationFeaturesContext();
  const {
    alignedManagedObjectsById,
    ignoredOperatorRecommendationRevisionById,
    includeConditionalAssetsWhenHealthy,
  } = useVirtPlatformCapabilitiesAutopilot();
  const alignedManagedObjects = alignedManagedObjectsById?.[capability.id];
  const assetOptions = includeConditionalAssetsWhenHealthy
    ? { includeConditionalAssetsWhenHealthy: true }
    : undefined;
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
        assetOptions,
      ),
    [assetOptions, capability, disabledAssets, disabledOperators, operatorRow.operatorName],
  );

  const hasManagedAssets = managedAssets.length > 0;
  const showOperatorSettings = shouldShowOperatorSettings(
    operatorRow.operatorName,
    operatorRow.status,
    capability,
    operatorAutopilotEnabled,
    { copyVariant, isLiveScenario, scenario: activeScenario },
  );
  const isExpandable = (() => {
    if (isInstallChoiceOperatorPicker) {
      return false;
    }

    if (isOperatorsOnlyCopy) {
      return showOperatorSettings;
    }

    return hasManagedAssets || showOperatorSettings;
  })();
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

  const operatorItem = operatorItemsMap?.[operatorRow.operatorName]?.[0];

  const lifecycleInstallStatus = operatorRow.usingAlternativeSolution
    ? 'missing'
    : operatorRow.status;

  const lifecycleDisplay = useMemo(
    () =>
      getOperatorLifecycleDisplay({
        isLiveScenario,
        operatorInstallStatus: lifecycleInstallStatus,
        operatorItem,
        operatorName: operatorRow.operatorName,
      }),
    [isLiveScenario, lifecycleInstallStatus, operatorItem, operatorRow.operatorName],
  );

  const ecosystemStatusDisplay = useMemo(
    () =>
      getOperatorEcosystemStatusDisplay({
        isLiveScenario,
        lifecycleDisplay,
        operatorItem,
        operatorRow,
        t,
      }),
    [isLiveScenario, lifecycleDisplay, operatorItem, operatorRow, t],
  );

  const configurationModeDisplay = useMemo(
    () =>
      getOperatorConfigurationModeDisplay(
        capability,
        operatorRow,
        operatorAutopilotEnabled,
        managedAssets,
        disabledAssets,
        disabledOperators,
        alignedManagedObjects,
        t,
        ignoredOperatorRecommendationRevisionById?.[capability.id]?.[operatorRow.operatorName],
      ),
    [
      alignedManagedObjects,
      capability,
      disabledAssets,
      disabledOperators,
      ignoredOperatorRecommendationRevisionById,
      managedAssets,
      operatorAutopilotEnabled,
      operatorRow,
      t,
    ],
  );

  const handleViewOperatorRecommendedSettings = useCallback(() => {
    onRequestViewOperatorRecommendedSettings?.({
      capability,
      operatorLabel: operatorRow.label,
      operatorName: operatorRow.operatorName,
    });
  }, [
    capability,
    onRequestViewOperatorRecommendedSettings,
    operatorRow.label,
    operatorRow.operatorName,
  ]);

  const updatePlanLabel = useMemo(
    () => getOperatorUpdatePlanLabel(lifecycleDisplay.updatePlan, t),
    [lifecycleDisplay.updatePlan, t],
  );

  const managementCell = useMemo(() => {
    if (showRecommendedConfigurationColumn) {
      return (
        <CapabilityOperatorRecommendedConfigurationCell
          canManageAutopilot={canManageAutopilot}
          capability={capability}
          operatorRow={operatorRow}
        />
      );
    }

    if (isEnforcementCopy) {
      return (
        <CapabilityOperatorEnforcementCell capability={capability} operatorRow={operatorRow} />
      );
    }

    return (
      <CapabilityOperatorAutopilotCell
        canManageAutopilot={canManageAutopilot}
        capability={capability}
        disabledAssets={disabledAssets}
        onRequestOperatorOptOut={onRequestOperatorOptOut}
        operatorRow={operatorRow}
      />
    );
  }, [
    canManageAutopilot,
    capability,
    disabledAssets,
    isEnforcementCopy,
    onRequestOperatorOptOut,
    operatorRow,
    showRecommendedConfigurationColumn,
  ]);

  const installLink = (() => {
    if (operatorRow.status !== 'missing' || operatorRow.usingAlternativeSolution) {
      return null;
    }

    if (isBundleInstallBlocked) {
      return (
        <DisconnectedCatalogInstallTooltip showTooltip>
          <span className="virt-platform-capability-card__action-muted">—</span>
        </DisconnectedCatalogInstallTooltip>
      );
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
            className="virt-platform-operator-table__expand-cell"
          />
        ) : (
          <Td className="virt-platform-operator-table__expand-cell" />
        )}
        {showBundleSelection && (
          <Td className="virt-platform-operator-table__selection-cell" dataLabel={t('Select')}>
            <Checkbox
              onChange={(_event, checked) =>
                onBundleSelectionChange?.(
                  setOperatorSelection(bundleSelection ?? {}, operatorRow.operatorName, checked),
                )
              }
              aria-label={t('Select {{operator}}', { operator: operatorRow.label })}
              id={`virt-platform-bundle-operator-${operatorRow.operatorName}`}
              isChecked={Boolean(bundleSelection?.[operatorRow.operatorName])}
              isDisabled={!isOperatorSelectableForBundleInstall(operatorRow)}
            />
          </Td>
        )}
        <Td className="virt-platform-operator-table__name-cell" dataLabel={t('Operator')}>
          <div className="virt-platform-cascade-table__name-indent--operator">
            <Flex
              alignItems={{ default: 'alignItemsCenter' }}
              className="virt-platform-capability-operators-panel__operator-name-row"
              gap={{ default: 'gapSm' }}
              wrap="wrap"
            >
              <FlexItem className="virt-platform-capability-operators-panel__operator-name">
                {operatorRow.label}
              </FlexItem>
              <FlexItem shrink={{ default: 'shrink' }}>
                <CapabilityOperatorHelpIcon operatorName={operatorRow.operatorName} />
              </FlexItem>
            </Flex>
          </div>
        </Td>
        {isInstallChoiceOperatorPicker ? (
          <>
            <Td className="virt-platform-operator-table__status-cell" dataLabel={t('Status')}>
              <EcosystemStatusLabel display={ecosystemStatusDisplay} />
            </Td>
            <Td
              className="virt-platform-operator-table__configuration-cell"
              dataLabel={t('Configuration')}
            >
              <ConfigurationModeCell
                onViewRecommendedSettings={
                  configurationModeDisplay.showViewRecommendedSettings
                    ? handleViewOperatorRecommendedSettings
                    : undefined
                }
                display={configurationModeDisplay}
              />
            </Td>
            <Td className="virt-platform-operator-table__actions-cell" dataLabel={t('Actions')}>
              <CapabilityOperatorInstallChoiceActionsMenu
                canManageAutopilot={canManageAutopilot}
                capability={capability}
                onRequestOperatorOptOut={onRequestOperatorOptOut}
                onRequestUninstall={onRequestOperatorUninstall}
                operatorAutopilotEnabled={operatorAutopilotEnabled}
                operatorLabel={operatorRow.label}
                operatorRow={operatorRow}
              />
            </Td>
          </>
        ) : (
          <>
            <Td className="virt-platform-operator-table__version-cell" dataLabel={t('Version')}>
              {lifecycleDisplay.version ?? (
                <span className="virt-platform-capability-card__action-muted">—</span>
              )}
            </Td>
            <Td
              className="virt-platform-operator-table__update-plan-cell"
              dataLabel={t('Update plan')}
            >
              {updatePlanLabel ?? (
                <span className="virt-platform-capability-card__action-muted">—</span>
              )}
            </Td>
            <Td className="virt-platform-operator-table__installed-cell" dataLabel={t('Installed')}>
              <Flex
                alignItems={{ default: 'alignItemsCenter' }}
                className="virt-platform-capability-table__row-inline"
                gap={{ default: 'gapSm' }}
              >
                <FlexItem>
                  <CapabilityInstallStatusText display={installLabelDisplay} />
                </FlexItem>
                {installLink && <FlexItem>{installLink}</FlexItem>}
              </Flex>
            </Td>
            {showManagementColumn && (
              <Td
                className="virt-platform-operator-table__management-cell"
                dataLabel={getInventoryManagementColumnLabel(copyVariant, t, layoutVariantId)}
              >
                {managementCell}
              </Td>
            )}
            <Td
              className="virt-platform-operator-table__lifecycle-status-cell"
              dataLabel={t('Operator status')}
            >
              <CapabilityOperatorLifecycleStatusLabel
                lifecycleStatus={lifecycleDisplay.lifecycleStatus}
              />
            </Td>
            <Td className="virt-platform-operator-table__actions-cell" dataLabel={t('Actions')}>
              <CapabilityOperatorExpandedActionsMenu
                canManageAutopilot={canManageAutopilot}
                capability={capability}
                copyVariant={copyVariant}
                onRequestOperatorOptOut={onRequestOperatorOptOut}
                onRequestUninstall={onRequestOperatorUninstall}
                onSetOperatorAlternativeSolution={onSetOperatorAlternativeSolution}
                operatorAutopilotEnabled={operatorAutopilotEnabled}
                operatorLabel={operatorRow.label}
                operatorName={operatorRow.operatorName}
                operatorRow={operatorRow}
                operatorStatus={operatorRow.status}
              />
            </Td>
          </>
        )}
      </Tr>
      {isExpandable && (
        <Tr isExpanded={isExpanded}>
          <Td colSpan={totalOperatorColumnCount} noPadding>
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
