import { VirtualizationFeatureOperators } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/types';

import { CapabilityId } from './types';

export type InventoryOverviewNavigationItem = {
  assetId?: string;
  capabilityId: CapabilityId;
  description?: string;
  id: string;
  label: string;
  operatorName?: VirtualizationFeatureOperators;
  searchQuery: string;
};

export const buildInventoryNavigationSearchQuery = (
  capabilityTitle: string,
  operatorLabel?: string,
  assetLabel?: string,
): string => [capabilityTitle, operatorLabel, assetLabel].filter(Boolean).join(' ');

export const scrollToInventoryTable = (): void => {
  window.requestAnimationFrame(() => {
    document
      .getElementById('virt-platform-capability-table')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
};

export const scrollToInventoryAssetRow = (assetId: string): void => {
  window.requestAnimationFrame(() => {
    document
      .querySelector(`[data-test="virt-platform-asset-${assetId}"]`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
};

export const scrollToInventoryCapabilityRow = (capabilityId: string): void => {
  window.requestAnimationFrame(() => {
    document
      .querySelector(`[data-test="virt-platform-capability-row-${capabilityId}"]`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
};
