import { FeatureHealthFilter, FeatureHealthInboxDisplay } from './getFeatureHealthInboxDisplay';
import { CapabilityInventoryItem } from './types';

export const filterFeatureHealthInboxItems = (
  items: CapabilityInventoryItem[],
  filter: FeatureHealthFilter,
  displaysById: Record<CapabilityInventoryItem['id'], FeatureHealthInboxDisplay>,
): CapabilityInventoryItem[] => {
  if (filter === 'all') {
    return items;
  }

  return items.filter((item) => {
    const display = displaysById[item.id];
    if (!display) {
      return false;
    }

    return filter === 'needs-action'
      ? display.filterCategory === 'needs-action'
      : display.filterCategory === 'up-to-date';
  });
};

export const getDefaultFeatureHealthFilter = (
  items: CapabilityInventoryItem[],
  displaysById: Record<CapabilityInventoryItem['id'], FeatureHealthInboxDisplay>,
): FeatureHealthFilter => {
  const hasNeedsAction = items.some(
    (item) => displaysById[item.id]?.filterCategory === 'needs-action',
  );

  return hasNeedsAction ? 'needs-action' : 'all';
};
