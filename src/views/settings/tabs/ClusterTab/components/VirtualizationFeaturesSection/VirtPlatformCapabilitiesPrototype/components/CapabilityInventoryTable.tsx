import React, { FC, useCallback, useState } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Table, TableVariant, Tbody, Td, Th, Thead, Tr } from '@patternfly/react-table';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import { getRecommendedInventoryTitle } from '../utils/getRecommendedInventoryTitle';
import {
  getCapabilityTableColumnCount,
  getFeatureStatusColumnVariant,
  InventoryTableCopyVariant,
  showsManagedObjectsColumn,
  showsSecondaryInventoryColumn,
  usesSplitInstalledStatusLayout,
} from '../utils/inventoryTableCopyVariant';
import { CapabilityId, CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';
import { useCapabilityInventoryTableSort } from '../utils/useCapabilityInventoryTableSort';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityCascadeTableColGroup from './CapabilityCascadeTableColGroup';
import CapabilityFeatureStatusColumnHeader from './CapabilityFeatureStatusColumnHeader';
import CapabilityInventoryManagementColumnHeader from './CapabilityInventoryManagementColumnHeader';
import CapabilityInventoryTableRow from './CapabilityInventoryTableRow';
import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';
import OperatorStatusColumnHeader from './OperatorStatusColumnHeader';

type CapabilityInventoryTableProps = {
  canManageAutopilot: boolean;
  copyVariant?: InventoryTableCopyVariant;
  inventorySearch?: string;
  items: CapabilityInventoryItem[];
  onAllowAutopilot: (id: CapabilityId) => void;
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestManualControl?: (capability: CapabilityInventoryItem) => void;
  onRequestOperatorOptOut: (target: OperatorAutopilotOptOutTarget) => void;
  onRequestOperatorUninstall: (target: OperatorUninstallTarget) => void;
  onRequestOptOut: (capability: CapabilityInventoryItem) => void;
  onRequestUninstallAll: (capability: CapabilityInventoryItem) => void;
  onRequestViewConfiguration?: (target: AssetConfigViewTarget) => void;
  onResumeEnforcement?: (id: CapabilityId) => void;
};

const CapabilityInventoryTable: FC<CapabilityInventoryTableProps> = ({
  canManageAutopilot,
  copyVariant = 'autopilot',
  inventorySearch = '',
  items,
  onAllowAutopilot,
  onRequestAssetOptOut,
  onRequestManualControl,
  onRequestOperatorOptOut,
  onRequestOperatorUninstall,
  onRequestOptOut,
  onRequestUninstallAll,
  onRequestViewConfiguration,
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
    isGlobalAutopilotEnabled,
  } = useVirtPlatformCapabilitiesAutopilot();
  const recommendedInventoryTitle = getRecommendedInventoryTitle(layoutVariantId, t);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

  const splitInstalledStatusLayout = usesSplitInstalledStatusLayout(copyVariant, layoutVariantId);
  const statusColumnVariant = getFeatureStatusColumnVariant(copyVariant, layoutVariantId);
  const showManagementColumn = showsManagedObjectsColumn(copyVariant, layoutVariantId);
  const tableColumnCount = getCapabilityTableColumnCount(copyVariant, layoutVariantId);

  const { getSortType, sortedItems } = useCapabilityInventoryTableSort({
    copyVariant,
    featureStatusSortContext: splitInstalledStatusLayout
      ? {
          alignedManagedObjectsById,
          alternativeOperatorsById,
          disabledAssetsById,
          disabledOperatorsById,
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
        splitInstalledStatusLayout && 'virt-platform-capability-table--split-feature-status',
      ]
        .filter(Boolean)
        .join(' ')}
      aria-label={recommendedInventoryTitle}
      id="virt-platform-capability-table"
      isExpandable
      variant={TableVariant.compact}
    >
      <CapabilityCascadeTableColGroup
        showManagementColumn={showsSecondaryInventoryColumn(copyVariant, layoutVariantId)}
        usesSplitFeatureStatusLayout={splitInstalledStatusLayout}
      />
      <Thead>
        <Tr>
          <Th className="virt-platform-cascade-table__expand-cell" />
          <Th className="virt-platform-cascade-table__name-cell" sort={getSortType(1)}>
            {t('Features')}
          </Th>
          <Th className="virt-platform-cascade-table__installed-cell" sort={getSortType(2)}>
            {t('Installed')}
          </Th>
          {statusColumnVariant === 'operator-configuration' && (
            <Th className="virt-platform-cascade-table__status-cell" sort={getSortType(3)}>
              <CapabilityFeatureStatusColumnHeader />
            </Th>
          )}
          {statusColumnVariant === 'operator-only' && (
            <Th className="virt-platform-cascade-table__status-cell" sort={getSortType(3)}>
              <OperatorStatusColumnHeader />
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
            <Td className="virt-platform-capability-table__empty-cell" colSpan={tableColumnCount}>
              {t('No matching features or operators')}
            </Td>
          </Tr>
        </Tbody>
      ) : (
        sortedItems.map((capability, index) => (
          <CapabilityInventoryTableRow
            canManageAutopilot={canManageAutopilot}
            capability={capability}
            copyVariant={copyVariant}
            inventorySearch={inventorySearch}
            isExpanded={expandedIds.has(capability.id)}
            key={capability.id}
            onAllowAutopilot={onAllowAutopilot}
            onRequestAssetOptOut={onRequestAssetOptOut}
            onRequestManualControl={onRequestManualControl}
            onRequestOperatorOptOut={onRequestOperatorOptOut}
            onRequestOperatorUninstall={onRequestOperatorUninstall}
            onRequestOptOut={onRequestOptOut}
            onRequestUninstallAll={onRequestUninstallAll}
            onRequestViewConfiguration={onRequestViewConfiguration}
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
