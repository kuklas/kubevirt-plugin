import React, { FC, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Button, ButtonVariant, Stack, StackItem } from '@patternfly/react-core';
import { PlusCircleIcon } from '@patternfly/react-icons';
import { buildVmSearchLabelContext } from '@virtualmachines/search/utils/buildVmSearchLabelContext';
import type { LabelFilterRowModel } from '@virtualmachines/search/utils/vmSearchLabelRows';
import {
  createUnsetLabelFilterRow,
  labelRowsToTokens,
  labelTokensToUiRows,
} from '@virtualmachines/search/utils/vmSearchLabelTokenCodec';

import VmSearchLabelKeyValueSlot from './VmSearchLabelKeyValueSlot';

type VmSearchLabelFilterBuilderProps = {
  setValue: (tokens: string[]) => void;
  value: string[];
  vms: V1VirtualMachine[];
};

const VmSearchLabelFilterBuilder: FC<VmSearchLabelFilterBuilderProps> = ({
  setValue,
  value,
  vms,
}) => {
  const { t } = useKubevirtTranslation();
  const lastEmittedKey = useRef<null | string>(null);
  const [rows, setRows] = useState<LabelFilterRowModel[]>(() => labelTokensToUiRows(value ?? []));
  const rowsRef = useRef(rows);
  rowsRef.current = rows;

  const valueKey = useMemo(() => value?.join('\x1e') ?? '', [value]);

  useEffect(() => {
    const incoming = valueKey;
    if (incoming === lastEmittedKey.current) {
      lastEmittedKey.current = null;
      return;
    }
    setRows(labelTokensToUiRows(value ?? []));
  }, [value, valueKey]);

  const context = useMemo(() => buildVmSearchLabelContext(vms), [vms]);

  const commitRows = useCallback(
    (next: LabelFilterRowModel[]) => {
      const tokens = labelRowsToTokens(next);
      lastEmittedKey.current = tokens.join('\x1e');
      setRows(next);
      setValue(tokens);
    },
    [setValue],
  );

  const updateSlot = useCallback(
    (index: number, row: LabelFilterRowModel) => {
      const cur = rowsRef.current;
      const next = cur.map((r, i) => (i === index ? row : r));
      commitRows(next);
    },
    [commitRows],
  );

  const addRow = useCallback(() => {
    const cur = rowsRef.current;
    const reindexed = cur.map((r, i) => ({ ...r, id: `slot-${i}` }));
    const next = [...reindexed, createUnsetLabelFilterRow(`slot-${cur.length}`)];
    commitRows(next);
  }, [commitRows]);

  const removeRow = useCallback(
    (index: number) => {
      const cur = rowsRef.current;
      if (cur.length <= 1) {
        return;
      }
      const filtered = cur.filter((_, i) => i !== index);
      const next = filtered.map((r, i) => ({ ...r, id: `slot-${i}` }));
      commitRows(next);
    },
    [commitRows],
  );

  return (
    <Stack hasGutter>
      {rows.map((row, index) => (
        <StackItem key={row.id}>
          <VmSearchLabelKeyValueSlot
            context={context}
            onChange={(r) => updateSlot(index, r)}
            onRemove={rows.length > 1 ? () => removeRow(index) : undefined}
            row={row}
            slotIndex={index}
          />
        </StackItem>
      ))}
      <StackItem>
        <Button
          data-test="adv-search-vm-labels-add-row"
          icon={<PlusCircleIcon />}
          onClick={addRow}
          variant={ButtonVariant.link}
        >
          {t('Add label filter')}
        </Button>
      </StackItem>
    </Stack>
  );
};

export default VmSearchLabelFilterBuilder;
