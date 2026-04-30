import React, { FC } from 'react';

import Timestamp from '@kubevirt-utils/components/Timestamp/Timestamp';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Content } from '@patternfly/react-core';
import { Table, Tbody, Td, Th, Thead, Tr } from '@patternfly/react-table';

import { VirtualizationStatusCondition } from '../utils/types';

import DiagnosticConditionStatusLabel from './DiagnosticConditionStatusLabel';
import DiagnosticSectionTitle from './DiagnosticSectionTitle';

type DiagnosticIssuesConditionsTableProps = {
  conditions: VirtualizationStatusCondition[];
  sourceRowCount: number;
};

const DiagnosticIssuesConditionsTable: FC<DiagnosticIssuesConditionsTableProps> = ({
  conditions,
  sourceRowCount,
}) => {
  const { t } = useKubevirtTranslation();
  const emptyMessage =
    sourceRowCount === 0
      ? t('This virtual machine has no status conditions to show.')
      : t('No status conditions match the current status filter or search.');

  return (
    <div className="VirtualMachineDiagnosticTab--issues-section">
      <DiagnosticSectionTitle
        description={t(
          'Conditions provide a standard mechanism for status reporting. Conditions are reported for all aspects of a VM.',
        )}
        stackClassName="VirtualMachineDiagnosticTab--section-head--compact"
        title={t('Status conditions')}
      />
      {conditions.length === 0 ? (
        <Content className="VirtualMachineDiagnosticTab--issues-section-empty" component="p">
          {emptyMessage}
        </Content>
      ) : (
        <Table className="VirtualMachineDiagnosticTab--table" variant="compact">
          <Thead>
            <Tr>
              <Th>{t('Condition type')}</Th>
              <Th>{t('Condition status')}</Th>
              <Th>{t('Reason')}</Th>
              <Th>{t('Last transition')}</Th>
              <Th>{t('Technical message')}</Th>
            </Tr>
          </Thead>
          <Tbody>
            {conditions.map((c) => (
              <Tr key={String(c.id ?? `${c.type}-${c.reason}`)}>
                <Td dataLabel={t('Condition type')}>{c.type || '-'}</Td>
                <Td dataLabel={t('Condition status')}>
                  <DiagnosticConditionStatusLabel condition={c} />
                </Td>
                <Td dataLabel={t('Reason')}>{c.reason || '-'}</Td>
                <Td dataLabel={t('Last transition')}>
                  {(c as { lastTransitionTime?: string }).lastTransitionTime ? (
                    <Timestamp
                      hideIcon
                      timestamp={(c as { lastTransitionTime?: string }).lastTransitionTime}
                    />
                  ) : (
                    '-'
                  )}
                </Td>
                <Td dataLabel={t('Technical message')}>{c.message || '-'}</Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      )}
    </div>
  );
};

export default DiagnosticIssuesConditionsTable;
