import { TFunction } from 'i18next';

type CapabilityCounts = {
  degraded: number;
  healthy: number;
  installing: number;
  missing: number;
  total: number;
};

export const getCapabilitySummaryText = (counts: CapabilityCounts, t: TFunction): string => {
  if (counts.healthy === counts.total) {
    return t('All {{total}} capabilities are active', { total: counts.total });
  }

  if (counts.healthy === 0 && counts.missing === counts.total) {
    return t('No capabilities are active yet');
  }

  if (counts.missing > 0 && counts.healthy > 0) {
    return t('{{active}} of {{total}} capabilities are active', {
      active: counts.healthy,
      total: counts.total,
    });
  }

  return t('{{active}} of {{total}} capabilities are active', {
    active: counts.healthy,
    total: counts.total,
  });
};
