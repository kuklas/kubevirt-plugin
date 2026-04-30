import React, { FC, useEffect, useMemo, useState } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import usePagination from '@kubevirt-utils/hooks/usePagination/usePagination';
import { paginationDefaultValues } from '@kubevirt-utils/hooks/usePagination/utils/constants';
import { NO_DATA_DASH } from '@kubevirt-utils/resources/vm/utils/constants';
import { columnSorting } from '@kubevirt-utils/utils/utils';
import PopoverContentWithLightspeedButton from '@lightspeed/components/PopoverContentWithLightspeedButton/PopoverContentWithLightspeedButton';
import { OLSPromptType } from '@lightspeed/utils/prompts';
import { ListPageBody } from '@openshift-console/dynamic-plugin-sdk';
import { Flex, FlexItem, Pagination } from '@patternfly/react-core';
import { Table, Th, Thead, Tr } from '@patternfly/react-table';

import DiagnosticNoIssuesEmptyState from '../components/DiagnosticNoIssuesEmptyState';
import DiagnosticSectionTitle from '../components/DiagnosticSectionTitle';
import DiagnosticSnapshotEnabledLabel from '../components/DiagnosticSnapshotEnabledLabel';
import useDiagnosticVolumeStatusTableColumns from '../hooks/useDiagnosticVolumeStatusTableColumns';
import { VirtualizationVolumeSnapshotStatus } from '../utils/types';
import VirtualMachineDiagnosticTabRow from '../VirtualMachineDiagnosticTabRow';

type VirtualMachineDiagnosticTabVolumeStatusProps = {
  volumeSnapshotStatuses: VirtualizationVolumeSnapshotStatus[];
};

const VirtualMachineDiagnosticTabVolumeStatus: FC<VirtualMachineDiagnosticTabVolumeStatusProps> = ({
  volumeSnapshotStatuses,
}) => {
  const { t } = useKubevirtTranslation();
  const [expend, setExpend] = useState<{ expended: Set<string>; ids: Set<string> }>({
    expended: new Set(),
    ids: new Set(),
  });

  const { activeColumns, sorting } = useDiagnosticVolumeStatusTableColumns();
  const { onPaginationChange, pagination } = usePagination();
  const sortedData = useMemo(
    () => columnSorting(volumeSnapshotStatuses, sorting?.direction, pagination, sorting?.column),
    [pagination, sorting, volumeSnapshotStatuses],
  );

  const cellRenderers = useMemo(
    () => ({
      message: (obj: Record<string, unknown>) => {
        const m = String(obj?.message ?? '');
        if (!m) {
          return NO_DATA_DASH;
        }
        return m.length > 120 ? `${m.slice(0, 120)}…` : m;
      },
      status: (obj: Record<string, unknown>) => (
        <DiagnosticSnapshotEnabledLabel value={obj?.status as boolean | undefined} />
      ),
    }),
    [],
  );

  useEffect(
    () =>
      volumeSnapshotStatuses.forEach(({ id }) => {
        setExpend((expendObj) => ({
          expended: new Set(),
          ids: new Set(expendObj?.ids).add(String(id)),
        }));
      }),
    [volumeSnapshotStatuses],
  );

  return (
    <>
      <DiagnosticSectionTitle
        description={t(
          'Shows whether each volume can be snapshotted. Expand a row for full technical details.',
        )}
        helpContent={(hide) => (
          <PopoverContentWithLightspeedButton
            content={t(
              'Volume Snapshot Status is a mechanism for reporting if a volume can be snapshotted or not.',
            )}
            hide={hide}
            promptType={OLSPromptType.VOLUME_SNAPSHOT_STATUS}
          />
        )}
        title={t('Volume snapshot status')}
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
              itemCount={volumeSnapshotStatuses?.length}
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

export default VirtualMachineDiagnosticTabVolumeStatus;
