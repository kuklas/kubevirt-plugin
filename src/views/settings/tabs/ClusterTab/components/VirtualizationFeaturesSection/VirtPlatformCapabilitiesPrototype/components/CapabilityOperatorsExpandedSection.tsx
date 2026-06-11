import React, { FC, useCallback, useMemo, useState } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Table, TableVariant, Th, Thead, Tr } from '@patternfly/react-table';
import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import { AdvancedBundleSelection } from '../utils/advancedBundleSelection';
import { filterCapabilityOperatorRows } from '../utils/filterCapabilityInventoryItems';
import { getCapabilityOperatorRows } from '../utils/getCapabilityOperatorOverview';
import {
  getInventoryManagementColumnLabel,
  InventoryTableCopyVariant,
  isOperatorsOnlyCopyVariant,
  showsOperatorManagementColumn,
  showsOperatorSecondaryInventoryColumn,
} from '../utils/inventoryTableCopyVariant';
import { CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityInventoryManagementColumnHeader from './CapabilityInventoryManagementColumnHeader';
import CapabilityOperatorExpandableRow from './CapabilityOperatorExpandableRow';
import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';
import CapabilityOperatorTableColGroup from './CapabilityOperatorTableColGroup';

type CapabilityOperatorsExpandedSectionProps = {
  bundleSelection?: AdvancedBundleSelection;
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  copyVariant?: InventoryTableCopyVariant;
  disabledAssets: Record<string, boolean>;
  inventorySearch?: string;
  onBundleSelectionChange?: (selection: AdvancedBundleSelection) => void;
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestOperatorOptOut: (target: OperatorAutopilotOptOutTarget) => void;
  onRequestOperatorUninstall: (target: OperatorUninstallTarget) => void;
  onRequestViewConfiguration?: (target: AssetConfigViewTarget) => void;
  onToggleAssetAutopilot: (assetName: string, enabled: boolean) => void;
};

const CapabilityOperatorsExpandedSection: FC<CapabilityOperatorsExpandedSectionProps> = ({
  bundleSelection,
  canManageAutopilot,
  capability,
  copyVariant = 'autopilot',
  disabledAssets,
  inventorySearch = '',
  onBundleSelectionChange,
  onRequestAssetOptOut,
  onRequestOperatorOptOut,
  onRequestOperatorUninstall,
  onRequestViewConfiguration,
  onToggleAssetAutopilot,
}) => {
  const { t } = useKubevirtTranslation();
  const { layoutVariantId, scenarioId } = useVirtCapabilityDemo();
  const showManagementColumn = showsOperatorManagementColumn(copyVariant, layoutVariantId);
  const isOperatorsOnlyCopy = isOperatorsOnlyCopyVariant(copyVariant);
  const showBundleSelection = Boolean(bundleSelection && onBundleSelectionChange);
  const isLiveScenario = scenarioId === 'live';
  const { operatorDetailsMap } = useVirtualizationFeaturesContext();
  const { alternativeOperatorsById, disabledOperatorsById, setOperatorAlternativeSolution } =
    useVirtPlatformCapabilitiesAutopilot();
  const disabledOperators = disabledOperatorsById?.[capability.id];
  const [expandedOperatorIds, setExpandedOperatorIds] = useState<Set<string>>(() => new Set());

  const operatorRows = useMemo(() => {
    const rows = getCapabilityOperatorRows(
      capability,
      operatorDetailsMap,
      isLiveScenario,
      t,
      alternativeOperatorsById,
    );

    return filterCapabilityOperatorRows(rows, capability, inventorySearch);
  }, [
    alternativeOperatorsById,
    capability,
    inventorySearch,
    isLiveScenario,
    operatorDetailsMap,
    t,
  ]);

  const toggleOperatorExpanded = useCallback((operatorId: VirtualizationFeatureOperators) => {
    setExpandedOperatorIds((prev) => {
      const next = new Set(prev);
      if (next.has(operatorId)) {
        next.delete(operatorId);
      } else {
        next.add(operatorId);
      }
      return next;
    });
  }, []);

  if (operatorRows.length === 0) {
    return null;
  }

  const tableClassName = [
    'virt-platform-capability-operators-panel__table',
    isOperatorsOnlyCopy && 'virt-platform-capability-operators-panel__table--operators-only',
    showBundleSelection && 'virt-platform-capability-operators-panel__table--with-selection',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="virt-platform-cascade-panel virt-platform-cascade-panel--operators">
      <Table
        aria-label={t('Operators for {{capability}}', { capability: capability.title })}
        className={tableClassName}
        isExpandable
        variant={TableVariant.compact}
      >
        <CapabilityOperatorTableColGroup
          showManagementColumn={showsOperatorSecondaryInventoryColumn(copyVariant, layoutVariantId)}
          showSelectionColumn={showBundleSelection}
        />
        <Thead>
          <Tr>
            <Th className="virt-platform-operator-table__expand-cell" />
            {showBundleSelection && (
              <Th
                className="virt-platform-operator-table__selection-cell"
                screenReaderText={t('Select')}
              />
            )}
            <Th className="virt-platform-operator-table__name-cell">
              <span className="virt-platform-cascade-table__name-indent--operator">
                {t('Operator')}
              </span>
            </Th>
            <Th className="virt-platform-operator-table__version-cell">{t('Version')}</Th>
            <Th className="virt-platform-operator-table__update-plan-cell">{t('Update plan')}</Th>
            <Th className="virt-platform-operator-table__installed-cell">{t('Installed')}</Th>
            {showManagementColumn && (
              <Th className="virt-platform-operator-table__management-cell">
                {copyVariant === 'enforcement' ? (
                  <CapabilityInventoryManagementColumnHeader copyVariant={copyVariant} />
                ) : (
                  getInventoryManagementColumnLabel(copyVariant, t, layoutVariantId)
                )}
              </Th>
            )}
            <Th className="virt-platform-operator-table__lifecycle-status-cell">
              {t('Operator status')}
            </Th>
            <Th
              className="virt-platform-operator-table__actions-cell"
              screenReaderText={t('Actions')}
            />
          </Tr>
        </Thead>
        {operatorRows.map((operatorRow, index) => (
          <CapabilityOperatorExpandableRow
            onSetOperatorAlternativeSolution={(enabled) =>
              setOperatorAlternativeSolution(capability.id, operatorRow.operatorName, enabled)
            }
            bundleSelection={bundleSelection}
            canManageAutopilot={canManageAutopilot}
            capability={capability}
            copyVariant={copyVariant}
            disabledAssets={disabledAssets}
            disabledOperators={disabledOperators}
            isExpanded={expandedOperatorIds.has(operatorRow.operatorName)}
            key={operatorRow.operatorName}
            onBundleSelectionChange={onBundleSelectionChange}
            onRequestAssetOptOut={onRequestAssetOptOut}
            onRequestOperatorOptOut={onRequestOperatorOptOut}
            onRequestOperatorUninstall={onRequestOperatorUninstall}
            onRequestViewConfiguration={onRequestViewConfiguration}
            onToggleAssetAutopilot={onToggleAssetAutopilot}
            onToggleExpand={() => toggleOperatorExpanded(operatorRow.operatorName)}
            operatorRow={operatorRow}
            rowIndex={index}
          />
        ))}
      </Table>
    </div>
  );
};

export default CapabilityOperatorsExpandedSection;
