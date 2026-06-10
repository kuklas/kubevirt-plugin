import { TFunction } from 'i18next';

import { CapabilityInventoryItem } from './types';

/** Compact install status for the recommended-installation toolbar; omitted when redundant. */
export const getCapabilityInstallSummaryHint = (
  items: CapabilityInventoryItem[],
  t: TFunction,
): null | string => {
  const total = items.length;
  const healthy = items.filter((item) => item.installStatus === 'healthy').length;
  const installing = items.filter((item) => item.installStatus === 'installing').length;
  const degraded = items.filter((item) => item.installStatus === 'degraded').length;

  if (healthy > 0 && healthy < total) {
    return t('{{installed}} of {{total}} installed', { installed: healthy, total });
  }

  if (healthy === 0 && installing > 0) {
    return t('{{installing}} of {{total}} installing', { installing, total });
  }

  if (degraded > 0) {
    return t('{{count}} of {{total}} need attention', { count: degraded, total });
  }

  if (healthy === 0 && total > 0) {
    return t('{{installed}} of {{total}} installed', { installed: healthy, total });
  }

  return null;
};

/** Summary for inventory when cluster autopilot is always enabled. */
export const getCapabilitySummaryText = (
  items: CapabilityInventoryItem[],
  t: TFunction,
): string => {
  const total = items.length;
  const healthy = items.filter((item) => item.installStatus === 'healthy').length;
  const installing = items.filter((item) => item.installStatus === 'installing').length;
  const degraded = items.filter((item) => item.installStatus === 'degraded').length;
  const preferenceOnCount = items.filter((item) => item.autopilotEnabled).length;
  const optedOutCount = items.filter((item) => !item.autopilotEnabled).length;

  if (optedOutCount > 0 && healthy === total) {
    return t(
      '{{active}} of {{total}} capabilities are active; {{optedOut}} opted out of autopilot',
      {
        active: healthy,
        optedOut: optedOutCount,
        total,
      },
    );
  }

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

  if (preferenceOnCount === total) {
    return t('All {{total}} capabilities are managed by autopilot', { total });
  }

  if (optedOutCount > 0) {
    return t(
      '{{managed}} of {{total}} capabilities are managed by autopilot; {{optedOut}} opted out',
      {
        managed: preferenceOnCount,
        optedOut: optedOutCount,
        total,
      },
    );
  }

  return t('No capabilities are active yet');
};
