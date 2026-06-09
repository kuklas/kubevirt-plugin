import { CapabilityInstallStatus, CapabilityInventoryItem } from './types';

const isInstalledStatus = (status: CapabilityInstallStatus): boolean =>
  status === 'healthy' || status === 'degraded';

export const isPerAssetManagementEnabled = (
  capability: CapabilityInventoryItem,
  operatorAutopilotEnabled: boolean,
  operatorInstallStatus?: CapabilityInstallStatus,
): boolean => {
  if (!capability.autopilotEnabled || !operatorAutopilotEnabled) {
    return false;
  }

  const installStatus = operatorInstallStatus ?? capability.installStatus;
  return isInstalledStatus(installStatus);
};
