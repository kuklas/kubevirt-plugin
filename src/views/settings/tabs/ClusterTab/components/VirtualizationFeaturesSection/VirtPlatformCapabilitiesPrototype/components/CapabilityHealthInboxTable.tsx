import React, { FC, useCallback, useMemo, useState } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Table, TableVariant, Tbody, Td, Th, Thead, Tr } from '@patternfly/react-table';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import { buildFeatureHealthInboxDisplays } from '../utils/buildFeatureHealthInboxDisplays';
import { filterFeatureHealthInboxItems } from '../utils/filterFeatureHealthInboxItems';
import { FeatureHealthFilter } from '../utils/getFeatureHealthInboxDisplay';
import { getRecommendedInventoryTitle } from '../utils/getRecommendedInventoryTitle';
import { CapabilityId, CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityHealthInboxTableColGroup from './CapabilityHealthInboxTableColGroup';
import CapabilityHealthInboxTableRow from './CapabilityHealthInboxTableRow';
import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';

type CapabilityHealthInboxTableProps = {
  canManageAutopilot: boolean;
  healthFilter: FeatureHealthFilter;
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

const CapabilityHealthInboxTable: FC<CapabilityHealthInboxTableProps> = ({
  canManageAutopilot,
  healthFilter,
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
  } = useVirtPlatformCapabilitiesAutopilot();
  const recommendedInventoryTitle = getRecommendedInventoryTitle(layoutVariantId, t);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

  const displaysById = useMemo(
    () =>
      buildFeatureHealthInboxDisplays({
        alignedManagedObjectsById,
        alternativeOperatorsById,
        disabledAssetsById,
        disabledOperatorsById,
        isLiveScenario,
        items,
        operatorDetailsMap,
        t,
      }),
    [
      alignedManagedObjectsById,
      alternativeOperatorsById,
      disabledAssetsById,
      disabledOperatorsById,
      isLiveScenario,
      items,
      operatorDetailsMap,
      t,
    ],
  );

  const filteredItems = useMemo(
    () => filterFeatureHealthInboxItems(items, healthFilter, displaysById),
    [displaysById, healthFilter, items],
  );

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

  const emptyMessage = (() => {
    if (healthFilter === 'needs-action') {
      return t('Nothing to do — all features are up to date.');
    }

    if (healthFilter === 'up-to-date') {
      return t('No features are fully up to date yet.');
    }

    return t('No matching features or operators');
  })();

  return (
    <Table
      aria-label={recommendedInventoryTitle}
      className="virt-platform-capability-table virt-platform-feature-health-inbox__table"
      id="virt-platform-capability-table"
      isExpandable
      variant={TableVariant.compact}
    >
      <CapabilityHealthInboxTableColGroup />
      <Thead>
        <Tr>
          <Th className="virt-platform-cascade-table__expand-cell" />
          <Th className="virt-platform-health-inbox__feature-cell">{t('Feature')}</Th>
          <Th className="virt-platform-health-inbox__status-cell">{t('Status')}</Th>
          <Th className="virt-platform-health-inbox__action-cell">{t('Action')}</Th>
          <Th
            className="virt-platform-capability-table__actions-cell"
            screenReaderText={t('Actions')}
          />
        </Tr>
      </Thead>
      {filteredItems.length === 0 ? (
        <Tbody>
          <Tr>
            <Td className="virt-platform-capability-table__empty-cell" colSpan={5}>
              {emptyMessage}
            </Td>
          </Tr>
        </Tbody>
      ) : (
        filteredItems.map((capability, index) => (
          <CapabilityHealthInboxTableRow
            canManageAutopilot={canManageAutopilot}
            capability={capability}
            display={displaysById[capability.id]}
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

export default CapabilityHealthInboxTable;
