import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { InventoryOverviewNavigationItem } from './inventoryNavigation';
import { CapabilityId } from './types';

export type InventoryAttentionExpansionState = {
  attentionCapabilityIds: Set<CapabilityId>;
  attentionOperatorKeys: Set<string>;
  expandedCapabilityIds: Set<CapabilityId>;
  expandedOperatorsByCapabilityId: Partial<
    Record<CapabilityId, Set<VirtualizationFeatureOperators>>
  >;
};

export const getAttentionOperatorKey = (
  capabilityId: CapabilityId,
  operatorName: VirtualizationFeatureOperators,
): string => `${capabilityId}:${operatorName}`;

export const buildInventoryAttentionExpansion = (
  items: InventoryOverviewNavigationItem[],
): InventoryAttentionExpansionState => {
  const expandedCapabilityIds = new Set<CapabilityId>();
  const attentionCapabilityIds = new Set<CapabilityId>();
  const attentionOperatorKeys = new Set<string>();
  const expandedOperatorsByCapabilityId: Partial<
    Record<CapabilityId, Set<VirtualizationFeatureOperators>>
  > = {};

  items.forEach((item) => {
    expandedCapabilityIds.add(item.capabilityId);
    attentionCapabilityIds.add(item.capabilityId);

    if (item.operatorName) {
      attentionOperatorKeys.add(getAttentionOperatorKey(item.capabilityId, item.operatorName));
      const current = expandedOperatorsByCapabilityId[item.capabilityId] ?? new Set();
      current.add(item.operatorName);
      expandedOperatorsByCapabilityId[item.capabilityId] = current;
    }
  });

  return {
    attentionCapabilityIds,
    attentionOperatorKeys,
    expandedCapabilityIds,
    expandedOperatorsByCapabilityId,
  };
};
