import { CapabilityId, CapabilityInventoryItem } from './types';

/** Install is allowed when every not-installed capability has autopilot enabled. */
export const areMissingCapabilitiesAutopilotEnabled = (
  items: CapabilityInventoryItem[],
  autopilotById: Record<CapabilityId, boolean>,
): boolean => {
  const missingItems = items.filter((item) => item.installStatus === 'missing');

  if (missingItems.length === 0) {
    return false;
  }

  return missingItems.every((item) => autopilotById[item.id]);
};
