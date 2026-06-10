import { useCallback, useEffect, useState } from 'react';

import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { buildInventoryAttentionExpansion } from './buildInventoryAttentionExpansion';
import {
  InventoryOverviewNavigationItem,
  scrollToInventoryAssetRow,
  scrollToInventoryCapabilityRow,
  scrollToInventoryTable,
} from './inventoryNavigation';
import { CapabilityId } from './types';

type UseCapabilityInventoryNavigationParams = {
  onInventorySearchChange?: (searchQuery: string) => void;
};

export const useCapabilityInventoryNavigation = ({
  onInventorySearchChange,
}: UseCapabilityInventoryNavigationParams = {}) => {
  const [expandedCapabilityIds, setExpandedCapabilityIds] = useState<Set<CapabilityId>>(
    () => new Set(),
  );
  const [expandedOperatorsByCapabilityId, setExpandedOperatorsByCapabilityId] = useState<
    Partial<Record<CapabilityId, Set<VirtualizationFeatureOperators>>>
  >({});
  const [highlightedAssetId, setHighlightedAssetId] = useState<null | string>(null);
  const [attentionCapabilityIds, setAttentionCapabilityIds] = useState<Set<CapabilityId>>(
    () => new Set(),
  );
  const [attentionOperatorKeys, setAttentionOperatorKeys] = useState<Set<string>>(() => new Set());

  const toggleCapabilityExpanded = useCallback((capabilityId: CapabilityId) => {
    setExpandedCapabilityIds((prev) => {
      const next = new Set(prev);
      if (next.has(capabilityId)) {
        next.delete(capabilityId);
      } else {
        next.add(capabilityId);
      }
      return next;
    });
  }, []);

  const toggleOperatorExpanded = useCallback(
    (capabilityId: CapabilityId, operatorName: VirtualizationFeatureOperators) => {
      setExpandedOperatorsByCapabilityId((prev) => {
        const current = new Set(prev[capabilityId] ?? []);
        if (current.has(operatorName)) {
          current.delete(operatorName);
        } else {
          current.add(operatorName);
        }
        return { ...prev, [capabilityId]: current };
      });
    },
    [],
  );

  const expandAllAttentionRows = useCallback(
    (items: InventoryOverviewNavigationItem[]) => {
      if (items.length === 0) {
        return;
      }

      onInventorySearchChange?.('');
      const expansion = buildInventoryAttentionExpansion(items);

      setExpandedCapabilityIds(expansion.expandedCapabilityIds);
      setExpandedOperatorsByCapabilityId(expansion.expandedOperatorsByCapabilityId);
      setAttentionCapabilityIds(expansion.attentionCapabilityIds);
      setAttentionOperatorKeys(expansion.attentionOperatorKeys);
      setHighlightedAssetId(null);
      scrollToInventoryTable();
    },
    [onInventorySearchChange],
  );

  const navigateToInventoryItem = useCallback(
    (item: InventoryOverviewNavigationItem) => {
      onInventorySearchChange?.('');
      setExpandedCapabilityIds((prev) => new Set(prev).add(item.capabilityId));
      setAttentionCapabilityIds((prev) => new Set(prev).add(item.capabilityId));

      if (item.operatorName) {
        setExpandedOperatorsByCapabilityId((prev) => {
          const current = new Set(prev[item.capabilityId] ?? []);
          current.add(item.operatorName!);
          return { ...prev, [item.capabilityId]: current };
        });
        setAttentionOperatorKeys((prev) =>
          new Set(prev).add(`${item.capabilityId}:${item.operatorName}`),
        );
      }

      setHighlightedAssetId(item.assetId ?? null);

      if (item.assetId) {
        scrollToInventoryTable();
        return;
      }

      scrollToInventoryCapabilityRow(item.capabilityId);
    },
    [onInventorySearchChange],
  );

  useEffect(() => {
    if (!highlightedAssetId) {
      return undefined;
    }

    const timer = window.setTimeout(() => scrollToInventoryAssetRow(highlightedAssetId), 200);

    return () => window.clearTimeout(timer);
  }, [expandedCapabilityIds, expandedOperatorsByCapabilityId, highlightedAssetId]);

  return {
    attentionCapabilityIds,
    attentionOperatorKeys,
    expandAllAttentionRows,
    expandedCapabilityIds,
    expandedOperatorsByCapabilityId,
    highlightedAssetId,
    navigateToInventoryItem,
    toggleCapabilityExpanded,
    toggleOperatorExpanded,
  };
};
