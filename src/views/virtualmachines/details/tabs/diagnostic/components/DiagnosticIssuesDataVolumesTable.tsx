import React, { FC } from 'react';

import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import useNamespaceParam from '@kubevirt-utils/hooks/useNamespaceParam';
import { DataVolumeModelGroupVersionKind } from '@kubevirt-utils/models';
import MulticlusterResourceLink from '@multicluster/components/MulticlusterResourceLink/MulticlusterResourceLink';
import { getCluster } from '@multicluster/helpers/selectors';
import { Content } from '@patternfly/react-core';
import { Table, Tbody, Td, Th, Thead, Tr } from '@patternfly/react-table';

import { VirtualizationDataVolumeStatus } from '../utils/types';

import DiagnosticImportPhaseLabel from './DiagnosticImportPhaseLabel';
import DiagnosticSectionTitle from './DiagnosticSectionTitle';

const formatProgress = (progress: string | undefined): string => {
  if (progress === undefined || progress === null || progress === '') {
    return '-';
  }
  return String(progress).includes('%') ? String(progress) : `${progress}%`;
};

type DiagnosticIssuesDataVolumesTableProps = {
  dataVolumes: VirtualizationDataVolumeStatus[];
  sourceRowCount: number;
  vm: V1VirtualMachine;
};

const DiagnosticIssuesDataVolumesTable: FC<DiagnosticIssuesDataVolumesTableProps> = ({
  dataVolumes,
  sourceRowCount,
  vm,
}) => {
  const { t } = useKubevirtTranslation();
  const namespace = useNamespaceParam();
  const emptyMessage =
    sourceRowCount === 0
      ? t('This virtual machine has no DataVolume import rows to show.')
      : t('No DataVolume import rows match the current status filter or search.');

  return (
    <div className="VirtualMachineDiagnosticTab--issues-section">
      <DiagnosticSectionTitle
        description={t('DataVolume Status is a mechanism for reporting if a volume succeeded.')}
        stackClassName="VirtualMachineDiagnosticTab--section-head--compact"
        title={t('DataVolume status')}
      />
      {dataVolumes.length === 0 ? (
        <Content className="VirtualMachineDiagnosticTab--issues-section-empty" component="p">
          {emptyMessage}
        </Content>
      ) : (
        <Table className="VirtualMachineDiagnosticTab--table" variant="compact">
          <Thead>
            <Tr>
              <Th>{t('DataVolume name')}</Th>
              <Th>{t('Import phase')}</Th>
              <Th>{t('Progress')}</Th>
              <Th>{t('Details')}</Th>
            </Tr>
          </Thead>
          <Tbody>
            {dataVolumes.map((dv) => (
              <Tr key={dv.id}>
                <Td dataLabel={t('DataVolume name')}>
                  {dv.name ? (
                    <MulticlusterResourceLink
                      cluster={getCluster(vm)}
                      groupVersionKind={DataVolumeModelGroupVersionKind}
                      name={dv.name}
                      namespace={namespace}
                    />
                  ) : (
                    '-'
                  )}
                </Td>
                <Td dataLabel={t('Import phase')}>
                  <DiagnosticImportPhaseLabel phase={String(dv.phase ?? '')} />
                </Td>
                <Td dataLabel={t('Progress')}>{formatProgress(dv.progress)}</Td>
                <Td dataLabel={t('Details')}>{dv.message || '-'}</Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      )}
    </div>
  );
};

export default DiagnosticIssuesDataVolumesTable;
