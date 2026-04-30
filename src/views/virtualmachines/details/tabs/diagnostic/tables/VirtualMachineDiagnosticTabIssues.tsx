import React, { FC, useMemo, useState } from 'react';

import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';
import Loading from '@kubevirt-utils/components/Loading/Loading';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Bullseye } from '@patternfly/react-core';

import DiagnosticIssuesConditionsTable from '../components/DiagnosticIssuesConditionsTable';
import DiagnosticIssuesDataVolumesTable from '../components/DiagnosticIssuesDataVolumesTable';
import DiagnosticIssuesToolbar from '../components/DiagnosticIssuesToolbar';
import DiagnosticIssuesVolumeSnapshotsTable from '../components/DiagnosticIssuesVolumeSnapshotsTable';
import DiagnosticNoIssuesEmptyState from '../components/DiagnosticNoIssuesEmptyState';
import DiagnosticSectionTitle from '../components/DiagnosticSectionTitle';
import { DiagnosticSeverityFilter } from '../utils/diagnosticConditionSeverity';
import {
  conditionMatchesSeverityFilter,
  dataVolumeMatchesSeverityFilter,
  rowMatchesSearch,
  volumeSnapshotMatchesSeverityFilter,
} from '../utils/diagnosticIssuesFilterUtils';
import {
  sortConditionsForDisplay,
  sortDataVolumesForDisplay,
  sortVolumeSnapshotsForDisplay,
} from '../utils/diagnosticIssuesSort';
import {
  VirtualizationDataVolumeStatus,
  VirtualizationStatusCondition,
  VirtualizationVolumeSnapshotStatus,
} from '../utils/types';

type VirtualMachineDiagnosticTabIssuesProps = {
  conditions: VirtualizationStatusCondition[];
  dataVolumesStatuses: VirtualizationDataVolumeStatus[];
  loadedColumns?: boolean;
  onStatusFilterChange?: (next: DiagnosticSeverityFilter) => void;
  statusFilter?: DiagnosticSeverityFilter;
  vm: V1VirtualMachine;
  volumeSnapshotStatuses: VirtualizationVolumeSnapshotStatus[];
};

const VirtualMachineDiagnosticTabIssues: FC<VirtualMachineDiagnosticTabIssuesProps> = ({
  conditions,
  dataVolumesStatuses,
  loadedColumns = true,
  onStatusFilterChange,
  statusFilter,
  vm,
  volumeSnapshotStatuses,
}) => {
  const { t } = useKubevirtTranslation();
  const [searchValue, setSearchValue] = useState('');
  const [internalStatusFilter, setInternalStatusFilter] = useState<DiagnosticSeverityFilter>('all');
  const effectiveStatusFilter = statusFilter ?? internalStatusFilter;
  const setEffectiveStatusFilter = (next: DiagnosticSeverityFilter) => {
    setInternalStatusFilter(next);
    onStatusFilterChange?.(next);
  };

  const filteredConditions = useMemo(() => {
    const rows = (conditions ?? []).filter((c) =>
      conditionMatchesSeverityFilter(c, effectiveStatusFilter),
    );
    const q = searchValue;
    return sortConditionsForDisplay(
      rows.filter((c) =>
        rowMatchesSearch(
          [
            c.type,
            c.reason,
            c.message,
            c.status,
            (c as { lastTransitionTime?: string }).lastTransitionTime,
          ],
          q,
        ),
      ),
    );
  }, [conditions, effectiveStatusFilter, searchValue]);

  const filteredDataVolumes = useMemo(() => {
    const rows = (dataVolumesStatuses ?? []).filter((dv) =>
      dataVolumeMatchesSeverityFilter(dv, effectiveStatusFilter),
    );
    const q = searchValue;
    return sortDataVolumesForDisplay(
      rows.filter((dv) => rowMatchesSearch([dv.name, dv.phase, dv.progress, dv.message], q)),
    );
  }, [dataVolumesStatuses, effectiveStatusFilter, searchValue]);

  const filteredVolumeSnapshots = useMemo(() => {
    const rows = (volumeSnapshotStatuses ?? []).filter((v) =>
      volumeSnapshotMatchesSeverityFilter(v, effectiveStatusFilter),
    );
    const q = searchValue;
    return sortVolumeSnapshotsForDisplay(
      rows.filter((v) => rowMatchesSearch([v.name, v.reason, v.message, v.status], q)),
    );
  }, [effectiveStatusFilter, searchValue, volumeSnapshotStatuses]);

  const hasAnySourceRows =
    (conditions?.length ?? 0) +
      (dataVolumesStatuses?.length ?? 0) +
      (volumeSnapshotStatuses?.length ?? 0) >
    0;

  const showDataVolumesSection = effectiveStatusFilter !== 'critical';
  const showVolumeSnapshotsSection = effectiveStatusFilter !== 'critical';

  const isNarrowedView = effectiveStatusFilter !== 'all' || searchValue.trim().length > 0;

  const hasConditionsRows = filteredConditions.length > 0;
  const hasDataVolumeRows = filteredDataVolumes.length > 0;
  const hasVolumeSnapshotRows = filteredVolumeSnapshots.length > 0;

  const hasAnyMatchingRow =
    hasConditionsRows ||
    (showDataVolumesSection && hasDataVolumeRows) ||
    (showVolumeSnapshotsSection && hasVolumeSnapshotRows);

  const eligibleSectionTitles = useMemo(() => {
    const titles = [t('Status conditions')];
    if (showDataVolumesSection) {
      titles.push(t('DataVolume status'));
    }
    if (showVolumeSnapshotsSection) {
      titles.push(t('Volume snapshot status'));
    }
    return titles;
  }, [showDataVolumesSection, showVolumeSnapshotsSection, t]);

  const noMatchesDescription = useMemo(
    () =>
      t(
        'The following diagnostic areas had no matching rows for the current status filter or search: {{sections}}.',
        { sections: eligibleSectionTitles.join(', ') },
      ),
    [eligibleSectionTitles, t],
  );

  if (!loadedColumns) {
    return (
      <div className="VirtualMachineDiagnosticTab--issues">
        <Bullseye>
          <Loading />
        </Bullseye>
      </div>
    );
  }

  if (!hasAnySourceRows) {
    const allSectionTitles = [
      t('Status conditions'),
      t('DataVolume status'),
      t('Volume snapshot status'),
    ].join(', ');
    return (
      <div className="VirtualMachineDiagnosticTab--issues">
        <DiagnosticSectionTitle
          stackClassName="VirtualMachineDiagnosticTab--section-head--compact"
          title={t('Issues')}
        />
        <DiagnosticNoIssuesEmptyState
          description={t(
            'No diagnostic data is available for this virtual machine yet. This tab covers: {{sections}}.',
            { sections: allSectionTitles },
          )}
          title={t('No issues')}
        />
      </div>
    );
  }

  if (isNarrowedView && hasAnySourceRows && !hasAnyMatchingRow) {
    return (
      <div className="VirtualMachineDiagnosticTab--issues">
        <DiagnosticSectionTitle
          stackClassName="VirtualMachineDiagnosticTab--section-head--compact"
          title={t('Issues')}
        />
        <DiagnosticIssuesToolbar
          onSearchChange={setSearchValue}
          onStatusFilterChange={setEffectiveStatusFilter}
          searchValue={searchValue}
          statusFilter={effectiveStatusFilter}
        />
        <DiagnosticNoIssuesEmptyState
          description={noMatchesDescription}
          title={t('No matching issues')}
        />
      </div>
    );
  }

  return (
    <div className="VirtualMachineDiagnosticTab--issues">
      <DiagnosticSectionTitle
        stackClassName="VirtualMachineDiagnosticTab--section-head--compact"
        title={t('Issues')}
      />
      <DiagnosticIssuesToolbar
        onSearchChange={setSearchValue}
        onStatusFilterChange={setEffectiveStatusFilter}
        searchValue={searchValue}
        statusFilter={effectiveStatusFilter}
      />
      {isNarrowedView ? (
        <>
          {hasConditionsRows && (
            <DiagnosticIssuesConditionsTable
              conditions={filteredConditions}
              sourceRowCount={conditions.length}
            />
          )}
          {showDataVolumesSection && hasDataVolumeRows && (
            <DiagnosticIssuesDataVolumesTable
              dataVolumes={filteredDataVolumes}
              sourceRowCount={dataVolumesStatuses.length}
              vm={vm}
            />
          )}
          {showVolumeSnapshotsSection && hasVolumeSnapshotRows && (
            <DiagnosticIssuesVolumeSnapshotsTable
              sourceRowCount={volumeSnapshotStatuses.length}
              volumeSnapshots={filteredVolumeSnapshots}
            />
          )}
        </>
      ) : (
        <>
          <DiagnosticIssuesConditionsTable
            conditions={filteredConditions}
            sourceRowCount={conditions.length}
          />
          {showDataVolumesSection && (
            <DiagnosticIssuesDataVolumesTable
              dataVolumes={filteredDataVolumes}
              sourceRowCount={dataVolumesStatuses.length}
              vm={vm}
            />
          )}
          {showVolumeSnapshotsSection && (
            <DiagnosticIssuesVolumeSnapshotsTable
              sourceRowCount={volumeSnapshotStatuses.length}
              volumeSnapshots={filteredVolumeSnapshots}
            />
          )}
        </>
      )}
    </div>
  );
};

export default VirtualMachineDiagnosticTabIssues;
