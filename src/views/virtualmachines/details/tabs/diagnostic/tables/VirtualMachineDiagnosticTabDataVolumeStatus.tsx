import React, { FC, useEffect, useMemo, useState } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import usePagination from '@kubevirt-utils/hooks/usePagination/usePagination';
import { paginationDefaultValues } from '@kubevirt-utils/hooks/usePagination/utils/constants';
import { columnSorting } from '@kubevirt-utils/utils/utils';
import { ListPageBody } from '@openshift-console/dynamic-plugin-sdk';
import { Flex, FlexItem, Pagination } from '@patternfly/react-core';
import { Table, Th, Thead, Tr } from '@patternfly/react-table';

import DiagnosticImportPhaseLabel from '../components/DiagnosticImportPhaseLabel';
import DiagnosticNoIssuesEmptyState from '../components/DiagnosticNoIssuesEmptyState';
import DiagnosticSectionTitle from '../components/DiagnosticSectionTitle';
import useDiagnosticDataVolumeStatusTableColumns from '../hooks/useDiagnosticDataVolumeStatusTableColumns';
import { VirtualizationDataVolumeStatus } from '../utils/types';
import VirtualMachineDiagnosticTabRow from '../VirtualMachineDiagnosticTabRow';

type VirtualMachineDiagnosticTabDataVolumeStatusProps = {
  dataVolumesStatuses: VirtualizationDataVolumeStatus[];
};

const VirtualMachineDiagnosticTabDataVolumeStatus: FC<
  VirtualMachineDiagnosticTabDataVolumeStatusProps
> = ({ dataVolumesStatuses }) => {
  const { t } = useKubevirtTranslation();
  const [expend, setExpend] = useState<{ expended: Set<string>; ids: Set<string> }>({
    expended: new Set(),
    ids: new Set(),
  });

  const { activeColumns, sorting } = useDiagnosticDataVolumeStatusTableColumns();
  const { onPaginationChange, pagination } = usePagination();
  const sortedData = useMemo(
    () => columnSorting(dataVolumesStatuses, sorting?.direction, pagination, sorting?.column),
    [dataVolumesStatuses, pagination, sorting],
  );

  const cellRenderers = useMemo(
    () => ({
      phase: (obj: Record<string, unknown>) => (
        <DiagnosticImportPhaseLabel phase={String(obj?.phase ?? '')} />
      ),
      progress: (obj: Record<string, unknown>) => {
        const p = obj?.progress;
        if (p === undefined || p === null || p === '') {
          return '—';
        }
        return String(p).includes('%') ? String(p) : `${p}%`;
      },
    }),
    [],
  );

  useEffect(
    () =>
      dataVolumesStatuses.forEach(({ id }) => {
        setExpend((expendObj) => ({
          expended: new Set(),
          ids: new Set(expendObj?.ids).add(String(id)),
        }));
      }),
    [dataVolumesStatuses],
  );

  return (
    <>
      <DiagnosticSectionTitle
        helpContent={t(
          'DataVolume status reports whether a volume import or clone completed successfully.',
        )}
        description={t('Import progress for DataVolumes attached to this virtual machine.')}
        title={t('DataVolume status')}
      />
      <ListPageBody>
        <Flex justifyContent={{ default: 'justifyContentSpaceBetween' }}>
          <FlexItem />
          <FlexItem>
            <Pagination
              onPerPageSelect={(_e, perPage, page, startIndex, endIndex) =>
                onPaginationChange({ endIndex, page, perPage, startIndex })
              }
              onSetPage={(_e, page, perPage, startIndex, endIndex) =>
                onPaginationChange({ endIndex, page, perPage, startIndex })
              }
              isLastFullPageShown
              itemCount={dataVolumesStatuses?.length}
              page={pagination?.page}
              perPage={pagination?.perPage}
              perPageOptions={paginationDefaultValues}
            />
          </FlexItem>
        </Flex>
      </ListPageBody>

      {sortedData.length === 0 ? (
        <DiagnosticNoIssuesEmptyState />
      ) : (
        <Table className="VirtualMachineDiagnosticTab--table" isExpandable variant="compact">
          <Thead>
            <Tr>
              <Th
                expand={{
                  areAllExpanded: expend.expended.size !== expend.ids.size,
                  collapseAllAriaLabel: t('Collapse all rows'),
                  onToggle: (_, __, isOpen) => {
                    setExpend((expendObj) => ({
                      expended: new Set(!isOpen ? [] : expendObj.ids),
                      ids: new Set(expendObj?.ids),
                    }));
                  },
                }}
              />
              {activeColumns?.map(({ cell: { sort }, title }, index) => (
                <Th key={title} sort={sort(index)}>
                  {title}
                </Th>
              ))}
            </Tr>
          </Thead>
          {sortedData.map((row, index) => (
            <VirtualMachineDiagnosticTabRow
              activeColumns={activeColumns}
              cellRenderers={cellRenderers}
              dataVolumeResourceLink
              expend={expend}
              index={index}
              key={row?.id}
              obj={row}
              setExpend={setExpend}
            />
          ))}
        </Table>
      )}
    </>
  );
};

export default VirtualMachineDiagnosticTabDataVolumeStatus;
