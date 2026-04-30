import React, { FC, useEffect, useMemo, useState } from 'react';

import ColumnManagement from '@kubevirt-utils/components/ColumnManagementModal/ColumnManagement';
import Loading from '@kubevirt-utils/components/Loading/Loading';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import usePagination from '@kubevirt-utils/hooks/usePagination/usePagination';
import { paginationDefaultValues } from '@kubevirt-utils/hooks/usePagination/utils/constants';
import { columnSorting } from '@kubevirt-utils/utils/utils';
import PopoverContentWithLightspeedButton from '@lightspeed/components/PopoverContentWithLightspeedButton/PopoverContentWithLightspeedButton';
import { OLSPromptType } from '@lightspeed/utils/prompts';
import { ListPageBody } from '@openshift-console/dynamic-plugin-sdk';
import {
  Bullseye,
  Pagination,
  SearchInput,
  Toolbar,
  ToolbarContent,
  ToolbarGroup,
  ToolbarItem,
} from '@patternfly/react-core';
import { Table, Th, Thead, Tr } from '@patternfly/react-table';

import DiagnosticConditionStatusLabel from '../components/DiagnosticConditionStatusLabel';
import DiagnosticNoIssuesEmptyState from '../components/DiagnosticNoIssuesEmptyState';
import DiagnosticSectionTitle from '../components/DiagnosticSectionTitle';
import useDiagnosticConditionsTableColumns from '../hooks/useDiagnosticConditionsTableColumns';
import {
  DiagnosticSeverityFilter,
  getDiagnosticConditionSeverity,
} from '../utils/diagnosticConditionSeverity';
import { VirtualizationStatusCondition } from '../utils/types';
import VirtualMachineDiagnosticTabRow from '../VirtualMachineDiagnosticTabRow';

type VirtualMachineDiagnosticTabConditionsProps = {
  conditions: VirtualizationStatusCondition[];
  severityFilter: DiagnosticSeverityFilter;
};

const VirtualMachineDiagnosticTabConditions: FC<VirtualMachineDiagnosticTabConditionsProps> = ({
  conditions,
  severityFilter,
}) => {
  const { t } = useKubevirtTranslation();
  const [searchValue, setSearchValue] = useState('');
  const [expend, setExpend] = useState<{ expended: Set<string>; ids: Set<string> }>({
    expended: new Set(),
    ids: new Set(),
  });

  const [columns, activeColumns, sorting, loadedColumns] = useDiagnosticConditionsTableColumns();
  const { onPaginationChange, pagination } = usePagination();

  const preFiltered = useMemo(() => {
    let rows = [...conditions];
    if (severityFilter !== 'all') {
      rows = rows.filter((r) => getDiagnosticConditionSeverity(r) === severityFilter);
    }
    const q = searchValue.trim().toLowerCase();
    if (q) {
      rows = rows.filter((r) =>
        [r.type, r.reason, r.message].some((f) =>
          String(f ?? '')
            .toLowerCase()
            .includes(q),
        ),
      );
    }
    return rows;
  }, [conditions, searchValue, severityFilter]);

  const sortedData = useMemo(
    () => columnSorting(preFiltered, sorting?.direction, pagination, sorting?.column),
    [preFiltered, pagination, sorting],
  );

  const cellRenderers = useMemo(
    () => ({
      status: (obj: Record<string, unknown>) => (
        <DiagnosticConditionStatusLabel
          condition={obj as unknown as VirtualizationStatusCondition}
        />
      ),
    }),
    [],
  );

  useEffect(
    () =>
      preFiltered.forEach(({ id }) => {
        setExpend((expendObj) => ({
          expended: new Set(),
          ids: new Set(expendObj?.ids).add(String(id)),
        }));
      }),
    [preFiltered],
  );

  if (!loadedColumns) {
    return (
      <Bullseye>
        <Loading />
      </Bullseye>
    );
  }

  if (!conditions?.length) {
    return (
      <>
        <DiagnosticSectionTitle
          helpContent={(hide) => (
            <PopoverContentWithLightspeedButton
              content={t(
                'Conditions provide a standard mechanism for status reporting. Conditions are reported for all aspects of a VM.',
              )}
              hide={hide}
              promptType={OLSPromptType.STATUS_CONDITIONS}
            />
          )}
          description={t('No conditions reported')}
          title={t('Status conditions')}
        />
        <DiagnosticNoIssuesEmptyState title={t('Everything looks good')} />
      </>
    );
  }

  return (
    <>
      <DiagnosticSectionTitle
        helpContent={(hide) => (
          <PopoverContentWithLightspeedButton
            content={t(
              'Conditions provide a standard mechanism for status reporting. Conditions are reported for all aspects of a VM.',
            )}
            hide={hide}
            promptType={OLSPromptType.STATUS_CONDITIONS}
          />
        )}
        description={t('Showing all status conditions')}
        title={t('Status conditions')}
      />
      <ListPageBody>
        <Toolbar className="VirtualMachineDiagnosticTab--toolbar">
          <ToolbarContent>
            <ToolbarGroup>
              <ToolbarItem>
                <SearchInput
                  onChange={(_e, v) => {
                    setSearchValue(v);
                    onPaginationChange({
                      endIndex: pagination?.perPage,
                      page: 1,
                      perPage: pagination?.perPage,
                      startIndex: 0,
                    });
                  }}
                  aria-label={t('Search conditions')}
                  onClear={() => setSearchValue('')}
                  placeholder={t('Search by reason, message, or type...')}
                  value={searchValue}
                />
              </ToolbarItem>
            </ToolbarGroup>
            <ToolbarGroup align={{ default: 'alignEnd' }}>
              <ToolbarItem>
                <Pagination
                  onPerPageSelect={(_e, perPage, page, startIndex, endIndex) =>
                    onPaginationChange({ endIndex, page, perPage, startIndex })
                  }
                  onSetPage={(_e, page, perPage, startIndex, endIndex) =>
                    onPaginationChange({ endIndex, page, perPage, startIndex })
                  }
                  isLastFullPageShown
                  itemCount={preFiltered?.length}
                  page={pagination?.page}
                  perPage={pagination?.perPage}
                  perPageOptions={paginationDefaultValues}
                />
              </ToolbarItem>
              <ColumnManagement
                columnLayout={{
                  columns: columns?.map(({ id, title }) => ({ id, title })),
                  id: 'diagnostic-tab-status',
                  selectedColumns: new Set(activeColumns?.map((col) => col?.id)),
                  type: t('VirtualMachine'),
                }}
              />
            </ToolbarGroup>
          </ToolbarContent>
        </Toolbar>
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
                <Th key={title} modifier="nowrap" sort={sort(index)}>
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

export default VirtualMachineDiagnosticTabConditions;
