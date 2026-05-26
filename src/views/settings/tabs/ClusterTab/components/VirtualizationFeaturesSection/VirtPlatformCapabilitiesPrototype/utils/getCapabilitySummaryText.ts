import { TFunction } from 'i18next';

import { CapabilityInventoryItem } from './types';

export const getCapabilitySummaryText = (
  items: CapabilityInventoryItem[],
  isGlobalAutopilotEnabled: boolean,
  t: TFunction,
): string => {
  const total = items.length;
  const healthy = items.filter((item) => item.installStatus === 'healthy').length;
  const installing = items.filter((item) => item.installStatus === 'installing').length;
  const degraded = items.filter((item) => item.installStatus === 'degraded').length;
  const preferenceOnCount = items.filter((item) => item.autopilotEnabled).length;

  if (healthy === total) {
    return t('All {{total}} capabilities are active', { total });
  }

  if (healthy > 0) {
    return t('{{active}} of {{total}} capabilities are active', {
      active: healthy,
      total,
    });
  }

  if (installing > 0) {
    return t('{{installing}} of {{total}} capabilities are installing', { installing, total });
  }

  if (degraded > 0) {
    return t('{{count}} of {{total}} capabilities need attention', { count: degraded, total });
  }

  if (isGlobalAutopilotEnabled) {
    if (preferenceOnCount === total) {
      return t('All {{total}} capabilities are managed by autopilot', { total });
    }
  } else if (preferenceOnCount === total) {
    return t('All {{total}} capabilities are enabled manually', { total });
  } else if (preferenceOnCount > 0) {
    return t('{{count}} of {{total}} capabilities are enabled manually', {
      count: preferenceOnCount,
      total,
    });
  }

  return t('No capabilities are active yet');
};
