import React, { FC, useCallback, useState } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Table, TableVariant, Tbody, Td, Th, Thead, Tr } from '@patternfly/react-table';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import { AdvancedBundleSelection } from '../utils/advancedBundleSelection';
import {
  getInventoryNameColumnLabel,
  getNoMatchingInventoryMessage,
} from '../utils/getInventoryCapabilityTerminology';
import { getRecommendedInventoryTitle } from '../utils/getRecommendedInventoryTitle';
import {
  getCapabilityTableColumnCount,
  getFeatureStatusColumnVariant,
  InventoryTableCopyVariant,
  showsFeatureInstalledColumn,
  showsManagedObjectsColumn,
  showsSecondaryInventoryColumn,
  usesStatusConfigurationFeatureColumns,
} from '../utils/inventoryTableCopyVariant';
import { CapabilityId, CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';
import { useCapabilityInventoryTableSort } from '../utils/useCapabilityInventoryTableSort';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityCascadeTableColGroup from './CapabilityCascadeTableColGroup';
import CapabilityInventoryManagementColumnHeader from './CapabilityInventoryManagementColumnHeader';
import CapabilityInventoryTableRow from './CapabilityInventoryTableRow';
import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';
import { OperatorRecommendedSettingsViewTarget } from './CapabilityOperatorRecommendedSettingsModal';
import ConfigurationColumnHeader from './ConfigurationColumnHeader';
import OperatorStatusColumnHeader from './OperatorStatusColumnHeader';

type CapabilityInventoryTableProps = {
  bundleSelection?: AdvancedBundleSelection;
  canManageAutopilot: boolean;
  copyVariant?: InventoryTableCopyVariant;
  inventorySearch?: string;
  items: CapabilityInventoryItem[];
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
};

const CapabilityInventoryTable: FC<CapabilityInventoryTableProps> = ({
  bundleSelection,
  canManageAutopilot,
  copyVariant = 'autopilot',
  inventorySearch = '',
  items,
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
}) => {
  const { t } = useKubevirtTranslation();
  const { layoutVariantId, scenarioId } = useVirtCapabilityDemo();
  const isLiveScenario = scenarioId === 'live';
  const { operatorDetailsMap } = useVirtualizationFeaturesContext();
  const {
    alignedManagedObjectsById,
    alternativeOperatorsById,
    disabledAssetsById,
    disabledOperatorsById,
    ignoredOperatorRecommendationRevisionById,
    ignoredRecommendationRevisionById,
    isGlobalAutopilotEnabled,
  } = useVirtPlatformCapabilitiesAutopilot();
  const recommendedInventoryTitle = getRecommendedInventoryTitle(layoutVariantId, t);
  const nameColumnLabel = getInventoryNameColumnLabel(layoutVariantId, t);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

  const statusConfigurationLayout = usesStatusConfigurationFeatureColumns(
    copyVariant,
    layoutVariantId,
  );
  const featureInstalledColumn = showsFeatureInstalledColumn(copyVariant, layoutVariantId);
  const statusColumnVariant = getFeatureStatusColumnVariant(copyVariant, layoutVariantId);
  const showManagementColumn = showsManagedObjectsColumn(copyVariant, layoutVariantId);
  const tableColumnCount = getCapabilityTableColumnCount(copyVariant, layoutVariantId);
  const showBundleSelection = Boolean(bundleSelection && onBundleSelectionChange);
  const totalColumnCount = tableColumnCount + (showBundleSelection ? 1 : 0);

  const { getSortType, sortedItems } = useCapabilityInventoryTableSort({
    copyVariant,
    featureStatusSortContext:
      statusConfigurationLayout || featureInstalledColumn
        ? {
            alignedManagedObjectsById,
            alternativeOperatorsById,
            disabledAssetsById,
            disabledOperatorsById,
            ignoredOperatorRecommendationRevisionById,
            ignoredRecommendationRevisionById,
            isLiveScenario,
            operatorDetailsMap,
          }
        : undefined,
    isGlobalAutopilotEnabled,
    items,
    layoutVariantId,
    t,
  });

  const toggleExpanded = useCallback((id: CapabilityId) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  return (
    <Table
      className={[
        'virt-platform-capability-table',
        featureInstalledColumn && 'virt-platform-capability-table--split-installed',
        statusConfigurationLayout && 'virt-platform-capability-table--split-status-configuration',
        showBundleSelection && 'virt-platform-capability-table--with-selection',
      ]
        .filter(Boolean)
        .join(' ')}
      aria-label={recommendedInventoryTitle}
      id="virt-platform-capability-table"
      isExpandable
      variant={TableVariant.compact}
    >
      <CapabilityCascadeTableColGroup
        featureStatusColumnVariant={statusColumnVariant}
        showManagementColumn={showsSecondaryInventoryColumn(copyVariant, layoutVariantId)}
        showSelectionColumn={showBundleSelection}
        showsFeatureInstalledColumn={featureInstalledColumn}
      />
      <Thead>
        <Tr>
          <Th className="virt-platform-cascade-table__expand-cell" />
          {showBundleSelection && (
            <Th
              className="virt-platform-cascade-table__selection-cell"
              screenReaderText={t('Select')}
            />
          )}
          <Th className="virt-platform-cascade-table__name-cell" sort={getSortType(1)}>
            {nameColumnLabel}
          </Th>
          {statusColumnVariant === 'status-and-configuration' && (
            <>
              <Th className="virt-platform-cascade-table__status-cell" sort={getSortType(2)}>
                <OperatorStatusColumnHeader useEcosystemStatusHelp />
              </Th>
              <Th className="virt-platform-cascade-table__configuration-cell" sort={getSortType(3)}>
                <ConfigurationColumnHeader />
              </Th>
            </>
          )}
          {featureInstalledColumn && (
            <Th className="virt-platform-cascade-table__installed-cell" sort={getSortType(2)}>
              {t('Installed')}
            </Th>
          )}
          {statusColumnVariant === 'operator-only' && (
            <Th className="virt-platform-cascade-table__status-cell" sort={getSortType(3)}>
              <OperatorStatusColumnHeader />
            </Th>
          )}
          {!statusColumnVariant && (
            <Th className="virt-platform-cascade-table__installed-cell" sort={getSortType(2)}>
              {t('Installed')}
            </Th>
          )}
          {showManagementColumn && (
            <Th className="virt-platform-cascade-table__management-cell" sort={getSortType(3)}>
              <CapabilityInventoryManagementColumnHeader copyVariant={copyVariant} />
            </Th>
          )}
          <Th
            className="virt-platform-cascade-table__actions-cell"
            screenReaderText={t('Actions')}
          />
        </Tr>
      </Thead>
      {sortedItems.length === 0 ? (
        <Tbody>
          <Tr>
            <Td className="virt-platform-capability-table__empty-cell" colSpan={totalColumnCount}>
              {getNoMatchingInventoryMessage(layoutVariantId, t)}
            </Td>
          </Tr>
        </Tbody>
      ) : (
        sortedItems.map((capability, index) => (
          <CapabilityInventoryTableRow
            bundleSelection={bundleSelection}
            canManageAutopilot={canManageAutopilot}
            capability={capability}
            copyVariant={copyVariant}
            inventorySearch={inventorySearch}
            isExpanded={expandedIds.has(capability.id)}
            key={capability.id}
            onAllowAutopilot={onAllowAutopilot}
            onBundleSelectionChange={onBundleSelectionChange}
            onRequestAssetOptOut={onRequestAssetOptOut}
            onRequestManualControl={onRequestManualControl}
            onRequestOperatorOptOut={onRequestOperatorOptOut}
            onRequestOperatorUninstall={onRequestOperatorUninstall}
            onRequestOptOut={onRequestOptOut}
            onRequestUninstallAll={onRequestUninstallAll}
            onRequestViewConfiguration={onRequestViewConfiguration}
            onRequestViewOperatorRecommendedSettings={onRequestViewOperatorRecommendedSettings}
            onResumeEnforcement={onResumeEnforcement}
            onToggleExpand={() => toggleExpanded(capability.id)}
            rowIndex={index}
          />
        ))
      )}
    </Table>
  );
};

export default CapabilityInventoryTable;
