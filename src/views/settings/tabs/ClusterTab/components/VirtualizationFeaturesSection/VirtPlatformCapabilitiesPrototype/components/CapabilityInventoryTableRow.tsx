import React, { FC, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Checkbox, Flex, FlexItem, Tooltip } from '@patternfly/react-core';
import { AngleRightIcon } from '@patternfly/react-icons';
import { ExpandableRowContent, Tbody, Td, Tr } from '@patternfly/react-table';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import {
  AdvancedBundleSelection,
  getCapabilityBundleCheckboxCheckedState,
  isCapabilityFullyInstalled,
  setCapabilitySelection,
} from '../utils/advancedBundleSelection';
import { filterBundleOperatorNames } from '../utils/capabilityOperatorConstants';
import { getCapabilityAutopilotDisplay } from '../utils/getCapabilityAutopilotDisplay';
import { getMissingOperatorsForCapability } from '../utils/getCapabilityOperatorOverview';
import {
  getInventoryNameColumnLabel,
  getSelectItemLabel,
} from '../utils/getInventoryCapabilityTerminology';
import { isInstallChoiceCustomOperatorPicker } from '../utils/inventoryLayoutVariants';
import {
  getCapabilityTableColumnCount,
  getFeatureStatusColumnVariant,
  getInventoryManagementColumnLabel,
  InventoryTableCopyVariant,
  isOperatorsOnlyCopyVariant,
  showsFeatureInstalledColumn,
  showsManagedObjectsColumn,
} from '../utils/inventoryTableCopyVariant';
import { resolveCapabilityAssetStates } from '../utils/resolveCapabilityAssetStates';
import { CapabilityId, CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityAssetsExpandedPanel from './CapabilityAssetsExpandedPanel';
import CapabilityAutopilotCell from './CapabilityAutopilotCell';
import CapabilityCardHelpIcon from './CapabilityCardHelpIcon';
import CapabilityEnforcementCell from './CapabilityEnforcementCell';
import CapabilityFeatureConfigurationModeCell from './CapabilityFeatureConfigurationModeCell';
import CapabilityFeatureEcosystemStatusCell from './CapabilityFeatureEcosystemStatusCell';
import CapabilityFeatureInstalledCountCell from './CapabilityFeatureInstalledCountCell';
import CapabilityInventoryTableRowActionsMenu from './CapabilityInventoryTableRowActionsMenu';
import CapabilityOperatorCell from './CapabilityOperatorCell';
import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';
import { OperatorRecommendedSettingsViewTarget } from './CapabilityOperatorRecommendedSettingsModal';
import CapabilityOperatorStatusCell from './CapabilityOperatorStatusCell';

type CapabilityInventoryTableRowProps = {
  bundleSelection?: AdvancedBundleSelection;
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  copyVariant?: InventoryTableCopyVariant;
  inventorySearch?: string;
  isExpanded: boolean;
  onAllowAutopilot: (id: CapabilityId) => void;
  onBundleSelectionChange?: (selection: AdvancedBundleSelection) => void;
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestManualControl?: (capability: CapabilityInventoryItem) => void;
  onRequestOperatorOptOut: (target: OperatorAutopilotOptOutTarget) => void;
  onRequestOperatorUninstall: (target: OperatorUninstallTarget) => void;
  onRequestOptOut: (capability: CapabilityInventoryItem) => void;
  onRequestUninstallAll: (capability: CapabilityInventoryItem) => void;
  onRequestViewConfiguration?: (target: AssetConfigViewTarget) => void;
  onRequestViewOperatorRecommendedSettings?: (
    target: OperatorRecommendedSettingsViewTarget,
  ) => void;
  onResumeEnforcement?: (id: CapabilityId) => void;
  onToggleExpand: () => void;
  rowIndex: number;
};

const CapabilityInventoryTableRow: FC<CapabilityInventoryTableRowProps> = ({
  bundleSelection,
  canManageAutopilot,
  capability,
  copyVariant = 'autopilot',
  inventorySearch = '',
  isExpanded,
  onAllowAutopilot,
  onBundleSelectionChange,
  onRequestAssetOptOut,
  onRequestManualControl,
  onRequestOperatorOptOut,
  onRequestOperatorUninstall,
  onRequestOptOut,
  onRequestUninstallAll,
  onRequestViewConfiguration,
  onRequestViewOperatorRecommendedSettings,
  onResumeEnforcement,
  onToggleExpand,
  rowIndex,
}) => {
  const isEnforcementCopy = copyVariant === 'enforcement';
  const isOperatorsOnlyCopy = isOperatorsOnlyCopyVariant(copyVariant);
  const { layoutVariantId, scenarioId } = useVirtCapabilityDemo();
  const isLiveScenario = scenarioId === 'live';
  const { operatorDetailsMap } = useVirtualizationFeaturesContext();
  const featureInstalledColumn = showsFeatureInstalledColumn(copyVariant, layoutVariantId);
  const statusColumnVariant = getFeatureStatusColumnVariant(copyVariant, layoutVariantId);
  const showManagementColumn = showsManagedObjectsColumn(copyVariant, layoutVariantId);
  const tableColumnCount = getCapabilityTableColumnCount(copyVariant, layoutVariantId);
  const showBundleSelection = Boolean(bundleSelection && onBundleSelectionChange);
  const totalColumnCount = tableColumnCount + (showBundleSelection ? 1 : 0);
  const { t } = useKubevirtTranslation();
  const nameColumnLabel = getInventoryNameColumnLabel(layoutVariantId, t);
  const {
    alternativeOperatorsById,
    disabledAssetsById,
    disabledOperatorsById,
    setAssetAutopilotEnabled,
  } = useVirtPlatformCapabilitiesAutopilot();
  const disabledAssets = disabledAssetsById?.[capability.id] ?? {};
  const disabledOperators = disabledOperatorsById?.[capability.id];
  const assets = useMemo(
    () => resolveCapabilityAssetStates(capability, disabledAssets, disabledOperators),
    [capability, disabledAssets, disabledOperators],
  );
  const { isGlobalAutopilotEnabled } = useVirtPlatformCapabilitiesAutopilot();
  const autopilotDisplay = useMemo(
    () =>
      getCapabilityAutopilotDisplay(
        capability,
        isGlobalAutopilotEnabled,
        t,
        disabledAssets,
        disabledOperators,
      ),
    [capability, disabledAssets, disabledOperators, isGlobalAutopilotEnabled, t],
  );
  const hasAssets = assets.length > 0;
  const hasOperators = filterBundleOperatorNames(capability.operators).length > 0;
  const isOptedOut = !capability.autopilotEnabled;
  const isInstallChoicePicker = isInstallChoiceCustomOperatorPicker(
    layoutVariantId,
    showBundleSelection,
  );
  const isExpandable = (() => {
    if (isInstallChoicePicker) {
      return hasOperators;
    }

    if (isOperatorsOnlyCopy) {
      return hasOperators;
    }

    return hasOperators || hasAssets;
  })();
  const selectableOperatorNames = useMemo(
    () =>
      getMissingOperatorsForCapability(
        capability,
        operatorDetailsMap,
        isLiveScenario,
        alternativeOperatorsById,
      ),
    [alternativeOperatorsById, capability, isLiveScenario, operatorDetailsMap],
  );
  const isFeatureFullyInstalled =
    showBundleSelection && hasOperators && isCapabilityFullyInstalled(selectableOperatorNames);
  const featureCheckboxCheckedState =
    showBundleSelection && bundleSelection
      ? getCapabilityBundleCheckboxCheckedState(
          capability,
          bundleSelection,
          selectableOperatorNames,
        )
      : false;

  return (
    <Tbody isExpanded={isExpanded}>
      <Tr data-test={`virt-platform-capability-row-${capability.id}`}>
        {isExpandable ? (
          <Td
            expand={{
              expandId: `capability-${capability.id}`,
              isExpanded,
              onToggle: onToggleExpand,
              rowIndex,
            }}
            className="virt-platform-cascade-table__expand-cell"
          />
        ) : (
          <Td className="virt-platform-cascade-table__expand-cell">
            {isOptedOut && !hasOperators && (
              <Tooltip content={t('Expand is unavailable for this capability.')}>
                <span
                  aria-hidden="true"
                  className="virt-platform-capability-table__expand-disabled"
                >
                  <AngleRightIcon />
                </span>
              </Tooltip>
            )}
          </Td>
        )}
        {showBundleSelection && (
          <Td className="virt-platform-cascade-table__selection-cell" dataLabel={t('Select')}>
            {hasOperators && (
              <Checkbox
                onChange={(_event, checked) =>
                  onBundleSelectionChange?.(
                    setCapabilitySelection(
                      bundleSelection ?? {},
                      capability,
                      checked,
                      selectableOperatorNames,
                    ),
                  )
                }
                aria-label={getSelectItemLabel(layoutVariantId, t, capability.title)}
                id={`virt-platform-bundle-feature-${capability.id}`}
                isChecked={featureCheckboxCheckedState}
                isDisabled={isFeatureFullyInstalled}
              />
            )}
          </Td>
        )}
        <Td className="virt-platform-cascade-table__name-cell" dataLabel={nameColumnLabel}>
          <Flex alignItems={{ default: 'alignItemsCenter' }} gap={{ default: 'gapSm' }}>
            <FlexItem>
              <span className="virt-platform-capability-table__capability-name">
                {capability.title}
              </span>
            </FlexItem>
            <FlexItem shrink={{ default: 'shrink' }}>
              <CapabilityCardHelpIcon capability={capability} />
            </FlexItem>
          </Flex>
        </Td>
        {statusColumnVariant === 'status-and-configuration' && (
          <>
            <Td className="virt-platform-cascade-table__status-cell" dataLabel={t('Status')}>
              <CapabilityFeatureEcosystemStatusCell capability={capability} />
            </Td>
            <Td
              className="virt-platform-cascade-table__configuration-cell"
              dataLabel={t('Configuration')}
            >
              <CapabilityFeatureConfigurationModeCell capability={capability} />
            </Td>
          </>
        )}
        {featureInstalledColumn && (
          <Td className="virt-platform-cascade-table__installed-cell" dataLabel={t('Installed')}>
            <CapabilityFeatureInstalledCountCell
              canManageAutopilot={canManageAutopilot}
              capability={capability}
            />
          </Td>
        )}
        {statusColumnVariant === 'operator-only' && (
          <Td className="virt-platform-cascade-table__status-cell" dataLabel={t('Status')}>
            <CapabilityOperatorStatusCell capability={capability} />
          </Td>
        )}
        {!statusColumnVariant && (
          <Td className="virt-platform-cascade-table__installed-cell" dataLabel={t('Installed')}>
            <CapabilityOperatorCell capability={capability} />
          </Td>
        )}
        {showManagementColumn && (
          <Td
            className="virt-platform-cascade-table__management-cell"
            dataLabel={getInventoryManagementColumnLabel(copyVariant, t, layoutVariantId)}
          >
            {isEnforcementCopy ? (
              <CapabilityEnforcementCell capability={capability} />
            ) : (
              <CapabilityAutopilotCell
                autopilotDisplay={autopilotDisplay}
                canManageAutopilot={canManageAutopilot}
                capability={capability}
                isGlobalAutopilotEnabled={isGlobalAutopilotEnabled}
              />
            )}
          </Td>
        )}
        <Td className="virt-platform-capability-table__actions-cell" dataLabel={t('Actions')}>
          <CapabilityInventoryTableRowActionsMenu
            canManageAutopilot={canManageAutopilot}
            capability={capability}
            copyVariant={copyVariant}
            onAllowAutopilot={onAllowAutopilot}
            onRequestManualControl={onRequestManualControl ?? onRequestOptOut}
            onRequestOptOut={onRequestOptOut}
            onRequestUninstallAll={onRequestUninstallAll}
            onResumeEnforcement={onResumeEnforcement ?? onAllowAutopilot}
          />
        </Td>
      </Tr>
      {isExpandable && (
        <Tr isExpanded={isExpanded}>
          <Td colSpan={totalColumnCount} noPadding>
            <ExpandableRowContent>
              <CapabilityAssetsExpandedPanel
                onToggleAssetAutopilot={(assetName, enabled) =>
                  setAssetAutopilotEnabled(capability.id, assetName, enabled)
                }
                bundleSelection={bundleSelection}
                canManageAutopilot={canManageAutopilot}
                capability={capability}
                copyVariant={copyVariant}
                disabledAssets={disabledAssets}
                inventorySearch={inventorySearch}
                onBundleSelectionChange={onBundleSelectionChange}
                onRequestAssetOptOut={onRequestAssetOptOut}
                onRequestOperatorOptOut={onRequestOperatorOptOut}
                onRequestOperatorUninstall={onRequestOperatorUninstall}
                onRequestViewConfiguration={onRequestViewConfiguration}
                onRequestViewOperatorRecommendedSettings={onRequestViewOperatorRecommendedSettings}
              />
            </ExpandableRowContent>
          </Td>
        </Tr>
      )}
    </Tbody>
  );
};

export default CapabilityInventoryTableRow;
