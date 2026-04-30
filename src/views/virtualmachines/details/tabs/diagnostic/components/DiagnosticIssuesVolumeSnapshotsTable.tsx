import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Content } from '@patternfly/react-core';
import { Table, Tbody, Td, Th, Thead, Tr } from '@patternfly/react-table';

import { VirtualizationVolumeSnapshotStatus } from '../utils/types';

import DiagnosticSectionTitle from './DiagnosticSectionTitle';
import DiagnosticSnapshotEnabledLabel from './DiagnosticSnapshotEnabledLabel';

type DiagnosticIssuesVolumeSnapshotsTableProps = {
  sourceRowCount: number;
  volumeSnapshots: VirtualizationVolumeSnapshotStatus[];
};

const DiagnosticIssuesVolumeSnapshotsTable: FC<DiagnosticIssuesVolumeSnapshotsTableProps> = ({
  sourceRowCount,
  volumeSnapshots,
}) => {
  const { t } = useKubevirtTranslation();
  const emptyMessage =
    sourceRowCount === 0
      ? t('This virtual machine has no volume snapshot status rows to show.')
      : t('No volume snapshot rows match the current status filter or search.');

  return (
    <div className="VirtualMachineDiagnosticTab--issues-section">
      <DiagnosticSectionTitle
        description={t(
          'Volume Snapshot Status is a mechanism for reporting if a volume can be snapshotted or not.',
        )}
        stackClassName="VirtualMachineDiagnosticTab--section-head--compact"
        title={t('Volume snapshot status')}
      />
      {volumeSnapshots.length === 0 ? (
        <Content className="VirtualMachineDiagnosticTab--issues-section-empty" component="p">
          {emptyMessage}
        </Content>
      ) : (
        <Table className="VirtualMachineDiagnosticTab--table" variant="compact">
          <Thead>
            <Tr>
              <Th>{t('Volume name')}</Th>
              <Th>{t('Snapshot enabled')}</Th>
              <Th>{t('Reason')}</Th>
              <Th>{t('Details')}</Th>
            </Tr>
          </Thead>
          <Tbody>
            {volumeSnapshots.map((v) => (
              <Tr key={String(v.id ?? v.name)}>
                <Td dataLabel={t('Volume name')}>{v.name || '-'}</Td>
                <Td dataLabel={t('Snapshot enabled')}>
                  <DiagnosticSnapshotEnabledLabel value={Boolean(v.status)} />
                </Td>
                <Td dataLabel={t('Reason')}>{v.reason || '-'}</Td>
                <Td dataLabel={t('Details')}>{v.message || '-'}</Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      )}
    </div>
  );
};

export default DiagnosticIssuesVolumeSnapshotsTable;
