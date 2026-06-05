import { TFunction } from 'i18next';

import { getCapabilityAutopilotDisplay } from './getCapabilityAutopilotDisplay';
import { CapabilityInventoryItem } from './types';

/** True when any capability has a failed operator install or failed autopilot assets. */
export const hasPlatformCapabilityErrors = (
  items: CapabilityInventoryItem[],
  t: TFunction,
): boolean =>
  items.some(
    (item) =>
      item.installStatus === 'degraded' ||
      getCapabilityAutopilotDisplay(item, true, t).health === 'failed',
  );
