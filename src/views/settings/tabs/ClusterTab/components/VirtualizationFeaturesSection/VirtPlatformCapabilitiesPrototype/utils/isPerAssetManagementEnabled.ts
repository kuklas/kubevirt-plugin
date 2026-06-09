import { CapabilityInventoryItem } from './types';

export const isPerAssetManagementEnabled = (
  capability: CapabilityInventoryItem,
  operatorAutopilotEnabled: boolean,
): boolean =>
  capability.installStatus === 'healthy' && capability.autopilotEnabled && operatorAutopilotEnabled;
