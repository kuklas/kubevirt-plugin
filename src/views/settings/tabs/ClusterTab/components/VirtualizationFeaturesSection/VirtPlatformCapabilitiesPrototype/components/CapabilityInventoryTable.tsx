import React, { FC, useCallback, useState } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Table, TableVariant, Th, Thead, Tr } from '@patternfly/react-table';

import { InventoryTableCopyVariant } from '../utils/inventoryTableCopyVariant';
import { CapabilityId, CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityCascadeTableColGroup from './CapabilityCascadeTableColGroup';
import CapabilityInventoryManagementColumnHeader from './CapabilityInventoryManagementColumnHeader';
import CapabilityInventoryTableRow from './CapabilityInventoryTableRow';
import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';

type CapabilityInventoryTableProps = {
  canManageAutopilot: boolean;
  copyVariant?: InventoryTableCopyVariant;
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
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

  const toggleExpanded = useCallback((id: string) => {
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
      aria-label={t('Recommended virtualization features')}
      className="virt-platform-capability-table"
      id="virt-platform-capability-table"
      isExpandable
      variant={TableVariant.compact}
    >
      <CapabilityCascadeTableColGroup />
      <Thead>
        <Tr>
          <Th className="virt-platform-cascade-table__expand-cell" />
          <Th className="virt-platform-cascade-table__name-cell">{t('Features')}</Th>
          <Th className="virt-platform-cascade-table__installed-cell">{t('Installed')}</Th>
          <Th className="virt-platform-cascade-table__management-cell">
            <CapabilityInventoryManagementColumnHeader copyVariant={copyVariant} />
          </Th>
          <Th
            className="virt-platform-cascade-table__actions-cell"
            screenReaderText={t('Actions')}
          />
        </Tr>
      </Thead>
      {items.map((capability, index) => (
        <CapabilityInventoryTableRow
          canManageAutopilot={canManageAutopilot}
          capability={capability}
          copyVariant={copyVariant}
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
      ))}
    </Table>
  );
};

export default CapabilityInventoryTable;
