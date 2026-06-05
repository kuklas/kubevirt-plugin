import { CapabilityId, CapabilityInstallStatus } from './types';

/** Installs in progress or failed cannot use autopilot preferences. */
export const resolveCapabilityAutopilotEnabled = (
  installStatus: CapabilityInstallStatus,
  autopilotById: Record<CapabilityId, boolean>,
  capabilityId: CapabilityId,
  isGlobalAutopilotEnabled: boolean,
): boolean => {
  if (installStatus === 'installing' || installStatus === 'degraded') {
    return false;
  }

  if (!isGlobalAutopilotEnabled) {
    return autopilotById[capabilityId] ?? false;
  }

  return autopilotById[capabilityId] ?? true;
};
