import React, { FC, useCallback, useMemo, useState } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Table, TableVariant, Th, Thead, Tr } from '@patternfly/react-table';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import { filterCapabilityOperatorRows } from '../utils/filterCapabilityInventoryItems';
import { getCapabilityOperatorRows } from '../utils/getCapabilityOperatorOverview';
import {
  getInventoryManagementColumnLabel,
  InventoryTableCopyVariant,
} from '../utils/inventoryTableCopyVariant';
import { CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityOperatorExpandableRow from './CapabilityOperatorExpandableRow';
import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';
import CapabilityOperatorTableColGroup from './CapabilityOperatorTableColGroup';

type CapabilityOperatorsExpandedSectionProps = {
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  copyVariant?: InventoryTableCopyVariant;
  disabledAssets: Record<string, boolean>;
  inventorySearch?: string;
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestOperatorOptOut: (target: OperatorAutopilotOptOutTarget) => void;
  onRequestOperatorUninstall: (target: OperatorUninstallTarget) => void;
  onRequestViewConfiguration?: (target: AssetConfigViewTarget) => void;
  onToggleAssetAutopilot: (assetName: string, enabled: boolean) => void;
};

const CapabilityOperatorsExpandedSection: FC<CapabilityOperatorsExpandedSectionProps> = ({
  canManageAutopilot,
  capability,
  copyVariant = 'autopilot',
  disabledAssets,
  inventorySearch = '',
  onRequestAssetOptOut,
  onRequestOperatorOptOut,
  onRequestOperatorUninstall,
  onRequestViewConfiguration,
  onToggleAssetAutopilot,
}) => {
  const { t } = useKubevirtTranslation();
  const { scenarioId } = useVirtCapabilityDemo();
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

  const toggleOperatorExpanded = useCallback((operatorId: string) => {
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

  return (
    <div className="virt-platform-cascade-panel virt-platform-cascade-panel--operators">
      <Table
        aria-label={t('Operators for {{capability}}', { capability: capability.title })}
        className="virt-platform-capability-operators-panel__table"
        isExpandable
        variant={TableVariant.compact}
      >
        <CapabilityOperatorTableColGroup />
        <Thead>
          <Tr>
            <Th className="virt-platform-operator-table__expand-cell" />
            <Th className="virt-platform-operator-table__name-cell">
              <span className="virt-platform-cascade-table__name-indent--operator">
                {t('Operator')}
              </span>
            </Th>
            <Th className="virt-platform-operator-table__lifecycle-status-cell">{t('Status')}</Th>
            <Th className="virt-platform-operator-table__version-cell">{t('Version')}</Th>
            <Th className="virt-platform-operator-table__update-plan-cell">{t('Update plan')}</Th>
            <Th className="virt-platform-operator-table__installed-cell">{t('Installed')}</Th>
            <Th className="virt-platform-operator-table__management-cell">
              {getInventoryManagementColumnLabel(copyVariant, t)}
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
            canManageAutopilot={canManageAutopilot}
            capability={capability}
            copyVariant={copyVariant}
            disabledAssets={disabledAssets}
            disabledOperators={disabledOperators}
            isExpanded={expandedOperatorIds.has(operatorRow.operatorName)}
            key={operatorRow.operatorName}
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
