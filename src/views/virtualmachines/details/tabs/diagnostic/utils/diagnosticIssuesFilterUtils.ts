import {
  DiagnosticSeverityFilter,
  getDiagnosticConditionSeverity,
} from './diagnosticConditionSeverity';
import {
  VirtualizationDataVolumeStatus,
  VirtualizationStatusCondition,
  VirtualizationVolumeSnapshotStatus,
} from './types';

export const conditionMatchesSeverityFilter = (
  c: VirtualizationStatusCondition,
  filter: DiagnosticSeverityFilter,
): boolean => filter === 'all' || getDiagnosticConditionSeverity(c) === filter;

export const volumeSnapshotMatchesSeverityFilter = (
  v: VirtualizationVolumeSnapshotStatus,
  filter: DiagnosticSeverityFilter,
): boolean => {
  if (filter === 'all') {
    return true;
  }
  if (filter === 'critical') {
    return false;
  }
  const isWarning = v.status === false;
  return filter === (isWarning ? 'warning' : 'healthy');
};

export const dataVolumeMatchesSeverityFilter = (
  dv: VirtualizationDataVolumeStatus,
  filter: DiagnosticSeverityFilter,
): boolean => {
  if (filter === 'all') {
    return true;
  }
  if (filter === 'critical') {
    return false;
  }
  const phase = String(dv.phase ?? '').toLowerCase();
  const healthy = phase === 'succeeded' || phase === 'complete';
  return filter === (healthy ? 'healthy' : 'warning');
};

export const rowMatchesSearch = (fields: (boolean | string | undefined)[], q: string): boolean => {
  const trimmed = q.trim().toLowerCase();
  if (!trimmed) {
    return true;
  }
  return fields.some((f) =>
    String(f ?? '')
      .toLowerCase()
      .includes(trimmed),
  );
};
