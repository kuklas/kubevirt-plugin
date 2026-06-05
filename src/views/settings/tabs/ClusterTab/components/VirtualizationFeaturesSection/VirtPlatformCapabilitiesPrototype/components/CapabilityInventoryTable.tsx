import React, { FC, useCallback, useState } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Table, TableVariant, Th, Thead, Tr } from '@patternfly/react-table';

import { CapabilityId, CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';

import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityInventoryTableRow from './CapabilityInventoryTableRow';
import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';

type CapabilityInventoryTableProps = {
  canManageAutopilot: boolean;
  items: CapabilityInventoryItem[];
  onAllowAutopilot: (id: CapabilityId) => void;
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestOperatorOptOut: (target: OperatorAutopilotOptOutTarget) => void;
  onRequestOperatorUninstall: (target: OperatorUninstallTarget) => void;
  onRequestOptOut: (capability: CapabilityInventoryItem) => void;
};

const CapabilityInventoryTable: FC<CapabilityInventoryTableProps> = ({
  canManageAutopilot,
  items,
  onAllowAutopilot,
  onRequestAssetOptOut,
  onRequestOperatorOptOut,
  onRequestOperatorUninstall,
  onRequestOptOut,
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
      aria-label={t('Virtualization features')}
      className="virt-platform-capability-table"
      id="virt-platform-capability-table"
      isExpandable
      variant={TableVariant.compact}
    >
      <Thead>
        <Tr>
          <Th />
          <Th>{t('Features')}</Th>
          <Th>{t('Operators')}</Th>
          <Th>{t('Autopilot')}</Th>
          <Th screenReaderText={t('Actions')} />
        </Tr>
      </Thead>
      {items.map((capability, index) => (
        <CapabilityInventoryTableRow
          canManageAutopilot={canManageAutopilot}
          capability={capability}
          isExpanded={expandedIds.has(capability.id)}
          key={capability.id}
          onAllowAutopilot={onAllowAutopilot}
          onRequestAssetOptOut={onRequestAssetOptOut}
          onRequestOperatorOptOut={onRequestOperatorOptOut}
          onRequestOperatorUninstall={onRequestOperatorUninstall}
          onRequestOptOut={onRequestOptOut}
          onToggleExpand={() => toggleExpanded(capability.id)}
          rowIndex={index}
        />
      ))}
    </Table>
  );
};

export default CapabilityInventoryTable;
