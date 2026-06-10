import React, { FC, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Flex, FlexItem, Tooltip } from '@patternfly/react-core';
import { AngleRightIcon } from '@patternfly/react-icons';
import { ExpandableRowContent, Tbody, Td, Tr } from '@patternfly/react-table';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import { filterBundleOperatorNames } from '../utils/capabilityOperatorConstants';
import { getCapabilityAutopilotDisplay } from '../utils/getCapabilityAutopilotDisplay';
import {
  getCapabilityTableColumnCount,
  getFeatureStatusColumnVariant,
  getInventoryManagementColumnLabel,
  InventoryTableCopyVariant,
  isOperatorsOnlyCopyVariant,
  showsManagedObjectsColumn,
  usesSplitInstalledStatusLayout,
} from '../utils/inventoryTableCopyVariant';
import { resolveCapabilityAssetStates } from '../utils/resolveCapabilityAssetStates';
import { CapabilityId, CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityAssetsExpandedPanel from './CapabilityAssetsExpandedPanel';
import CapabilityAutopilotCell from './CapabilityAutopilotCell';
import CapabilityCardHelpIcon from './CapabilityCardHelpIcon';
import CapabilityEnforcementCell from './CapabilityEnforcementCell';
import CapabilityFeatureInstalledCountCell from './CapabilityFeatureInstalledCountCell';
import CapabilityFeatureStatusCell from './CapabilityFeatureStatusCell';
import CapabilityInventoryTableRowActionsMenu from './CapabilityInventoryTableRowActionsMenu';
import CapabilityOperatorCell from './CapabilityOperatorCell';
import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';
import CapabilityOperatorStatusCell from './CapabilityOperatorStatusCell';

type CapabilityInventoryTableRowProps = {
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  copyVariant?: InventoryTableCopyVariant;
  inventorySearch?: string;
  isExpanded: boolean;
  onAllowAutopilot: (id: CapabilityId) => void;
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestManualControl?: (capability: CapabilityInventoryItem) => void;
  onRequestOperatorOptOut: (target: OperatorAutopilotOptOutTarget) => void;
  onRequestOperatorUninstall: (target: OperatorUninstallTarget) => void;
  onRequestOptOut: (capability: CapabilityInventoryItem) => void;
  onRequestUninstallAll: (capability: CapabilityInventoryItem) => void;
  onRequestViewConfiguration?: (target: AssetConfigViewTarget) => void;
  onResumeEnforcement?: (id: CapabilityId) => void;
  onToggleExpand: () => void;
  rowIndex: number;
};

const CapabilityInventoryTableRow: FC<CapabilityInventoryTableRowProps> = ({
  canManageAutopilot,
  capability,
  copyVariant = 'autopilot',
  inventorySearch = '',
  isExpanded,
  onAllowAutopilot,
  onRequestAssetOptOut,
  onRequestManualControl,
  onRequestOperatorOptOut,
  onRequestOperatorUninstall,
  onRequestOptOut,
  onRequestUninstallAll,
  onRequestViewConfiguration,
  onResumeEnforcement,
  onToggleExpand,
  rowIndex,
}) => {
  const isEnforcementCopy = copyVariant === 'enforcement';
  const isOperatorsOnlyCopy = isOperatorsOnlyCopyVariant(copyVariant);
  const { layoutVariantId } = useVirtCapabilityDemo();
  const splitInstalledStatusLayout = usesSplitInstalledStatusLayout(copyVariant, layoutVariantId);
  const statusColumnVariant = getFeatureStatusColumnVariant(copyVariant, layoutVariantId);
  const showManagementColumn = showsManagedObjectsColumn(copyVariant, layoutVariantId);
  const tableColumnCount = getCapabilityTableColumnCount(copyVariant, layoutVariantId);
  const { t } = useKubevirtTranslation();
  const { disabledAssetsById, disabledOperatorsById, setAssetAutopilotEnabled } =
    useVirtPlatformCapabilitiesAutopilot();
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
  const isExpandable = isOperatorsOnlyCopy ? hasOperators : hasOperators || hasAssets;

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
        <Td className="virt-platform-cascade-table__name-cell" dataLabel={t('Features')}>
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
        <Td className="virt-platform-cascade-table__installed-cell" dataLabel={t('Installed')}>
          {splitInstalledStatusLayout ? (
            <CapabilityFeatureInstalledCountCell
              canManageAutopilot={canManageAutopilot}
              capability={capability}
            />
          ) : (
            <CapabilityOperatorCell capability={capability} />
          )}
        </Td>
        {statusColumnVariant === 'operator-configuration' && (
          <Td
            className="virt-platform-cascade-table__status-cell"
            dataLabel={t('Status (Operator / Configuration)')}
          >
            <CapabilityFeatureStatusCell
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
          <Td colSpan={tableColumnCount} noPadding>
            <ExpandableRowContent>
              <CapabilityAssetsExpandedPanel
                onToggleAssetAutopilot={(assetName, enabled) =>
                  setAssetAutopilotEnabled(capability.id, assetName, enabled)
                }
                canManageAutopilot={canManageAutopilot}
                capability={capability}
                copyVariant={copyVariant}
                disabledAssets={disabledAssets}
                inventorySearch={inventorySearch}
                onRequestAssetOptOut={onRequestAssetOptOut}
                onRequestOperatorOptOut={onRequestOperatorOptOut}
                onRequestOperatorUninstall={onRequestOperatorUninstall}
                onRequestViewConfiguration={onRequestViewConfiguration}
              />
            </ExpandableRowContent>
          </Td>
        </Tr>
      )}
    </Tbody>
  );
};

export default CapabilityInventoryTableRow;
