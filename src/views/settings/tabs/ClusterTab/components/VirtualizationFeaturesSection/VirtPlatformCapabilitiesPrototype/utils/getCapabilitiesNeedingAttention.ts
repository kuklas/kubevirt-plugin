import { CapabilityInstallStatus, CapabilityInventoryItem } from './types';

const ATTENTION_STATUSES: CapabilityInstallStatus[] = ['degraded', 'installing'];

export const getCapabilitiesNeedingAttention = (
  items: CapabilityInventoryItem[],
): CapabilityInventoryItem[] =>
  items.filter((item) => ATTENTION_STATUSES.includes(item.installStatus));
