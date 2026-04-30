import { getDiagnosticConditionSeverity } from './diagnosticConditionSeverity';
import {
  VirtualizationDataVolumeStatus,
  VirtualizationStatusCondition,
  VirtualizationVolumeSnapshotStatus,
} from './types';

const conditionSeverityRank = (c: VirtualizationStatusCondition): number => {
  const s = getDiagnosticConditionSeverity(c);
  if (s === 'critical') {
    return 3;
  }
  if (s === 'warning') {
    return 2;
  }
  return 0;
};

export const sortConditionsForDisplay = (
  rows: VirtualizationStatusCondition[],
): VirtualizationStatusCondition[] =>
  [...rows].sort((a, b) => {
    const d = conditionSeverityRank(b) - conditionSeverityRank(a);
    if (d !== 0) {
      return d;
    }
    return (a.type ?? '').localeCompare(b.type ?? '');
  });

export const sortVolumeSnapshotsForDisplay = (
  rows: VirtualizationVolumeSnapshotStatus[],
): VirtualizationVolumeSnapshotStatus[] =>
  [...rows].sort((a, b) => {
    const pa = a.status === false ? 1 : 0;
    const pb = b.status === false ? 1 : 0;
    if (pb !== pa) {
      return pb - pa;
    }
    return (a.name ?? '').localeCompare(b.name ?? '');
  });

const dvAttentionRank = (dv: VirtualizationDataVolumeStatus): number => {
  const phase = String(dv.phase ?? '').toLowerCase();
  return phase === 'succeeded' || phase === 'complete' ? 0 : 1;
};

export const sortDataVolumesForDisplay = (
  rows: VirtualizationDataVolumeStatus[],
): VirtualizationDataVolumeStatus[] =>
  [...rows].sort((a, b) => {
    const d = dvAttentionRank(b) - dvAttentionRank(a);
    if (d !== 0) {
      return d;
    }
    return (a.name ?? '').localeCompare(b.name ?? '');
  });
