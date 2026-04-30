import React, { FC, useCallback, useMemo } from 'react';

import MultiSelectTypeahead from '@kubevirt-utils/components/MultiSelectTypeahead/MultiSelectTypeahead';
import SelectTypeahead from '@kubevirt-utils/components/SelectTypeahead/SelectTypeahead';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { vmLabelSearchGroupIdForKey } from '@kubevirt-utils/vm-search/vmLabelFilterTokens';
import { Button, ButtonVariant, Split, SplitItem } from '@patternfly/react-core';
import { TrashIcon } from '@patternfly/react-icons';
import { VmSearchLabelContext } from '@virtualmachines/search/utils/buildVmSearchLabelContext';
import {
  LabelFilterRowModel,
  parseVmLabelSearchSlotGroupPrefixValue,
  VM_LABEL_SEARCH_SLOT_SYSTEM_VALUE,
  vmSearchLabelRowActiveKeyForValueField,
  vmSearchLabelRowSelectedValues,
  vmSearchLabelRowTypeaheadKeyValue,
} from '@virtualmachines/search/utils/vmSearchLabelRows';

import { buildVmSearchLabelKeyOptions } from '../utils/vmSearchLabelTypeaheadOptions';

type VmSearchLabelKeyValueSlotProps = {
  context: VmSearchLabelContext;
  onChange: (row: LabelFilterRowModel) => void;
  onRemove?: () => void;
  row: LabelFilterRowModel;
  slotIndex: number;
};

const VmSearchLabelKeyValueSlot: FC<VmSearchLabelKeyValueSlotProps> = ({
  context,
  onChange,
  onRemove,
  row,
  slotIndex,
}) => {
  const { t } = useKubevirtTranslation();
  const slotTestId = `adv-search-vm-labels-slot-${slotIndex}`;
  const keyInputId = `${row.id}-key-input`;
  const valueLabelId = `${row.id}-value-label`;

  const selectedKeyValue = useMemo(() => vmSearchLabelRowTypeaheadKeyValue(row), [row]);
  const activeLabelKey = useMemo(() => vmSearchLabelRowActiveKeyForValueField(row), [row]);
  const selectedValues = useMemo(() => vmSearchLabelRowSelectedValues(row).slice().sort(), [row]);

  const keyOptions = useMemo(() => buildVmSearchLabelKeyOptions(context, t), [context, t]);
  const valueOptions = useMemo(
    () => (activeLabelKey ? (context.valuesByKey.get(activeLabelKey) ?? []).slice().sort() : []),
    [activeLabelKey, context.valuesByKey],
  );

  const showValueField =
    (row.kind === 'keyPicked' || row.kind === 'exact' || row.kind === 'groupSpecific') &&
    Boolean(activeLabelKey);

  const onKeySelected = (v: string | undefined) => {
    const str = v ?? '';
    const id = row.id;
    if (str === '') {
      onChange({ id, kind: 'unset' });
      return;
    }
    if (str === VM_LABEL_SEARCH_SLOT_SYSTEM_VALUE) {
      onChange({ id, kind: 'systemAny' });
      return;
    }
    const gid = parseVmLabelSearchSlotGroupPrefixValue(str);
    if (gid !== undefined) {
      onChange({ groupId: gid, id, kind: 'groupAny' });
      return;
    }
    onChange({ id, kind: 'keyPicked', labelKey: str });
  };

  const onValueSelectionChange = useCallback(
    (selected: string[]) => {
      if (!showValueField) {
        return;
      }
      const id = row.id;
      const key = activeLabelKey;
      if (!key) {
        return;
      }
      if (selected.length === 0) {
        onChange({ id, kind: 'keyPicked', labelKey: key });
        return;
      }
      if (selected.length === 1) {
        onChange({ id, kind: 'exact', pair: `${key}=${selected[0]}` });
        return;
      }
      onChange({
        groupId: vmLabelSearchGroupIdForKey(key),
        id,
        kind: 'groupSpecific',
        pairs: [...selected].sort().map((val) => `${key}=${val}`),
      });
    },
    [activeLabelKey, onChange, row.id, showValueField],
  );

  return (
    <Split className="adv-search-vm-labels-kv-split">
      <SplitItem className="adv-search-vm-labels-kv-split__item">
        <div className="adv-search-vm-labels-kv-field">
          <label className="adv-search-vm-labels-kv-field__label" htmlFor={keyInputId}>
            {t('Key')}
          </label>
          <div className="adv-search-vm-labels-kv-field__control">
            <SelectTypeahead
              clearButtonMode="selection"
              dataTestId={`${slotTestId}-key`}
              inputId={keyInputId}
              menuFitContent
              options={keyOptions}
              placeholder={t('Search key')}
              selectedValue={selectedKeyValue}
              setSelectedValue={(next) => onKeySelected(next === undefined ? '' : next)}
            />
          </div>
        </div>
      </SplitItem>
      <SplitItem className="adv-search-vm-labels-kv-split__item">
        <div className="adv-search-vm-labels-kv-field">
          <span className="adv-search-vm-labels-kv-field__label" id={valueLabelId}>
            {t('Value')}
          </span>
          <div
            aria-labelledby={valueLabelId}
            className="adv-search-vm-labels-kv-field__control"
            role="group"
          >
            {showValueField ? (
              <MultiSelectTypeahead
                allResourceNames={valueOptions}
                data-test={`${slotTestId}-value`}
                emptyValuePlaceholder={t('Any value')}
                hasCheckboxes
                selectedResourceNames={selectedValues}
                selectPlaceholder={t('Values selected')}
                setSelectedResourceNames={onValueSelectionChange}
              />
            ) : (
              <span className="pf-v6-c-helper-text">{t('Select key first')}</span>
            )}
          </div>
        </div>
      </SplitItem>
      {onRemove && (
        <SplitItem className="adv-search-vm-labels-kv-split__remove">
          <Button
            aria-label={t('Remove label filter')}
            icon={<TrashIcon />}
            onClick={onRemove}
            variant={ButtonVariant.plain}
          />
        </SplitItem>
      )}
    </Split>
  );
};

export default VmSearchLabelKeyValueSlot;
