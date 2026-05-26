import { CapabilityId, CapabilityInstallStatus } from './types';

/** Installs in progress or failed cannot use autopilot preferences. */
export const resolveCapabilityAutopilotEnabled = (
  installStatus: CapabilityInstallStatus,
  autopilotById: Record<CapabilityId, boolean>,
  capabilityId: CapabilityId,
): boolean => {
  if (installStatus === 'installing' || installStatus === 'degraded') {
    return false;
  }

  return autopilotById[capabilityId] ?? false;
};
