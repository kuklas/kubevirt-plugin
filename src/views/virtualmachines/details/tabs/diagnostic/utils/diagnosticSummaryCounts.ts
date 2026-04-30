import { getDiagnosticConditionSeverity } from './diagnosticConditionSeverity';
import {
  VirtualizationDataVolumeStatus,
  VirtualizationStatusCondition,
  VirtualizationVolumeSnapshotStatus,
} from './types';

/** Matches Issues filter: succeeded/complete import is healthy (case-insensitive). */
export const isDataVolumeRowHealthy = (
  dv: Pick<VirtualizationDataVolumeStatus, 'phase'>,
): boolean => {
  const phase = String(dv.phase ?? '').toLowerCase();
  return phase === 'succeeded' || phase === 'complete';
};

/** Snapshot row is a warning when API reports snapshotting is not allowed. */
export const isVolumeSnapshotRowHealthy = (
  v: Pick<VirtualizationVolumeSnapshotStatus, 'status'>,
): boolean => v.status !== false;

export type DiagnosticsSummaryCounts = {
  critical: number;
  healthy: number;
  total: number;
  warning: number;
};

/**
 * One bucket per Issues table row: VM conditions (critical/warning/healthy from K8s status + heuristics),
 * DataVolume rows (warning if import not complete), volume snapshot rows (warning if not snapshottable).
 */
export const countDiagnosticsSummaryRows = (
  conditions: VirtualizationStatusCondition[],
  dataVolumesStatuses: VirtualizationDataVolumeStatus[],
  volumeSnapshotStatuses: VirtualizationVolumeSnapshotStatus[],
): DiagnosticsSummaryCounts => {
  let critical = 0;
  let warning = 0;
  let healthy = 0;

  (conditions ?? []).forEach((c) => {
    const s = getDiagnosticConditionSeverity(c);
    if (s === 'critical') {
      critical += 1;
    } else if (s === 'warning') {
      warning += 1;
    } else {
      healthy += 1;
    }
  });

  (dataVolumesStatuses ?? []).forEach((dv) => {
    if (isDataVolumeRowHealthy(dv)) {
      healthy += 1;
    } else {
      warning += 1;
    }
  });

  (volumeSnapshotStatuses ?? []).forEach((v) => {
    if (isVolumeSnapshotRowHealthy(v)) {
      healthy += 1;
    } else {
      warning += 1;
    }
  });

  return { critical, healthy, total: critical + warning + healthy, warning };
};

/** Rows that need attention (same total the Diagnostics tab badge shows). */
export const countDiagnosticsAttentionRows = (counts: DiagnosticsSummaryCounts): number =>
  counts.critical + counts.warning;
