import type { TFunction } from 'react-i18next';

import { VirtualizationStatusCondition } from './types';

export type DiagnosticConditionSeverity = 'critical' | 'healthy' | 'warning';

export type DiagnosticSeverityFilter = 'all' | DiagnosticConditionSeverity;

/** Every severity bucket the Issues filter and summary cards use (conditions, DataVolumes, volume snapshots). */
export const DIAGNOSTIC_SEVERITY_FILTER_VALUES: DiagnosticSeverityFilter[] = [
  'all',
  'critical',
  'warning',
  'healthy',
];

export const getDiagnosticSeverityFilterLabel = (
  filter: DiagnosticSeverityFilter,
  t: TFunction,
): string => {
  switch (filter) {
    case 'all':
      return t('All statuses');
    case 'critical':
      return t('Critical');
    case 'warning':
      return t('Warning');
    case 'healthy':
      return t('Healthy');
    default: {
      const _exhaustive: never = filter;
      return String(_exhaustive);
    }
  }
};

export const getDiagnosticConditionSeverity = (
  condition: Pick<VirtualizationStatusCondition, 'reason' | 'status' | 'type'>,
): DiagnosticConditionSeverity => {
  if (condition.status === 'False') {
    return 'critical';
  }
  const hint = `${condition.reason ?? ''} ${condition.type ?? ''}`.toLowerCase();
  if (hint.includes('degrad')) {
    return 'warning';
  }
  return 'healthy';
};
