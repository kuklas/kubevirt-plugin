import React, { ReactNode } from 'react';
import cn from 'classnames';

import useNamespaceParam from '@kubevirt-utils/hooks/useNamespaceParam';
import { DataVolumeModelGroupVersionKind } from '@kubevirt-utils/models';
import { NO_DATA_DASH } from '@kubevirt-utils/resources/vm/utils/constants';
import MulticlusterResourceLink from '@multicluster/components/MulticlusterResourceLink/MulticlusterResourceLink';
import { getCluster } from '@multicluster/helpers/selectors';
import {
  K8sResourceCommon,
  RedExclamationCircleIcon,
  YellowExclamationTriangleIcon,
} from '@openshift-console/dynamic-plugin-sdk';
import { ExpandableRowContent, Tbody, Td, Tr } from '@patternfly/react-table';

import { NAME_COLUMN_ID } from './hooks/constants';

type CellRenderers = Record<string, (obj: Record<string, unknown>) => ReactNode>;

type VirtualMachineDiagnosticTabRowProps = {
  activeColumns: { id: string }[];
  cellRenderers?: CellRenderers;
  dataVolumeResourceLink?: boolean;
  expend: { expended: Set<string>; ids: Set<string> };
  index: number;
  /** Condition, volume snapshot, or DataVolume row shape */
  obj: object & { id?: string; message?: string; status?: boolean | string };
  setExpend: React.Dispatch<React.SetStateAction<{ expended: Set<string>; ids: Set<string> }>>;
};

const VirtualMachineDiagnosticTabRow = ({
  activeColumns,
  cellRenderers,
  dataVolumeResourceLink = false,
  expend,
  index,
  obj,
  setExpend,
}: VirtualMachineDiagnosticTabRowProps) => {
  const namespace = useNamespaceParam();
  const row = obj as Record<string, unknown> & {
    id?: string;
    message?: string;
    status?: boolean | string;
  };
  const rowId = String(row?.id ?? '');
  const isExpanded = expend?.expended.has(rowId) && Boolean(row?.message);
  const activeColumnsObj = new Set<string>(activeColumns.map(({ id }) => id));

  const renderCell = (column: string) => {
    const custom = cellRenderers?.[column]?.(row);
    if (custom !== undefined && custom !== null) {
      return custom;
    }
    if (column === NAME_COLUMN_ID && dataVolumeResourceLink) {
      return (
        <MulticlusterResourceLink
          cluster={getCluster(obj as K8sResourceCommon)}
          groupVersionKind={DataVolumeModelGroupVersionKind}
          name={row?.[column]?.toString()}
          namespace={namespace}
        />
      );
    }
    const raw = row?.[column];
    if (raw === undefined || raw === null) {
      return NO_DATA_DASH;
    }
    return raw.toString();
  };

  return (
    <Tbody isExpanded={isExpanded}>
      <Tr className={cn({ 'VirtualMachineDiagnosticTabRow--row': isExpanded })}>
        <Td
          expand={
            row?.message && {
              expandId: `message-${index}`,
              isExpanded,
              onToggle: () =>
                setExpend((expendObj) => {
                  isExpanded ? expendObj.expended.delete(rowId) : expendObj.expended.add(rowId);
                  return { expended: new Set(expendObj.expended), ids: new Set(expendObj.ids) };
                }),
              rowIndex: index,
            }
          }
        />
        {[...activeColumnsObj]?.map((column) => (
          <Td id={column} key={column}>
            {renderCell(column)}
          </Td>
        ))}
      </Tr>
      {row?.message && (
        <Tr isExpanded={isExpanded}>
          <Td colSpan={12}>
            <div className="VirtualMachineDiagnosticTabRow--expanded">
              {row?.status === 'False' && <RedExclamationCircleIcon />}
              {!row?.status && <YellowExclamationTriangleIcon />}
              <ExpandableRowContent>{String(row.message)}</ExpandableRowContent>
            </div>
          </Td>
        </Tr>
      )}
    </Tbody>
  );
};

export default VirtualMachineDiagnosticTabRow;
