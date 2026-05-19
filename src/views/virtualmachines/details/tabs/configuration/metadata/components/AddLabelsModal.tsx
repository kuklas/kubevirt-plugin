import React, { FC, useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom-v5-compat';

import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';
import TabModal from '@kubevirt-utils/components/TabModal/TabModal';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import {
  Alert,
  AlertVariant,
  Button,
  ButtonVariant,
  FormGroup,
  Grid,
  GridItem,
  List,
  ListItem,
  Stack,
  StackItem,
  TextInput,
} from '@patternfly/react-core';
import { PlusCircleIcon } from '@patternfly/react-icons';

import { buildLabelsFromModalRows, LabelModalRowInput } from '../utils/addLabelsModalSubmit';
import { findExistingLabelKeyCaseVariantOnVm } from '../utils/labelCaseVariantOnVm';
import { isSystemLabelKey } from '../utils/labelMetadataUtils';
import { PREDEFINED_VM_LABEL_KEYS } from '../utils/suggestedVmMetadataKeys';

import MetadataKeyTypeahead from './MetadataKeyTypeahead/MetadataKeyTypeahead';
import LabelCaseVariantChoice, { LabelCaseVariantResolution } from './LabelCaseVariantChoice';

import '../metadata-tab.scss';

type AddLabelsModalProps = {
  /** When set, the same rows are merged into each VM (bulk). Otherwise only {@link vm} is updated. */
  applyTargetVms?: V1VirtualMachine[];
  existingLabelKeys: string[];
  isOpen: boolean;
  /** Absolute path from console root to VM Labels and annotations tab (single-VM flows). */
  labelsTabHref?: string;
  onBulkLabelsSubmit?: (
    items: { labels: Record<string, string>; vm: V1VirtualMachine }[],
  ) => Promise<void>;
  onClose: () => void;
  onSubmit?: (labels: Record<string, string>) => Promise<void>;
  vm: V1VirtualMachine;
};

const AddLabelsModal: FC<AddLabelsModalProps> = ({
  applyTargetVms,
  existingLabelKeys,
  isOpen,
  labelsTabHref,
  onBulkLabelsSubmit,
  onClose,
  onSubmit,
  vm,
}) => {
  const { t } = useKubevirtTranslation();
  const navigate = useNavigate();
  const [rows, setRows] = useState<LabelModalRowInput[]>([{ key: '', value: '' }]);
  const [submitError, setSubmitError] = useState<string>();
  const [sessionKeys, setSessionKeys] = useState<string[]>([]);

  const targetVms = useMemo(
    () => (applyTargetVms?.length ? applyTargetVms : [vm]),
    [applyTargetVms, vm],
  );

  const resourceLabelKeys = useMemo(
    () =>
      Array.from(
        new Set([
          ...targetVms.flatMap((v) => Object.keys(v?.metadata?.labels ?? {})),
          ...existingLabelKeys,
        ]),
      ).sort(),
    [existingLabelKeys, targetVms],
  );

  const onSessionKeyAdd = useCallback((key: string) => {
    setSessionKeys((prev) => (prev.includes(key) ? prev : [...prev, key]));
  }, []);

  const resetForm = () => {
    setRows([{ key: '', value: '' }]);
    setSubmitError(undefined);
    setSessionKeys([]);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const addRow = () => setRows((r) => [...r, { key: '', value: '' }]);

  const updateRow = (index: number, field: keyof LabelModalRowInput, value: string) => {
    setRows((prev) =>
      prev.map((row, i) => {
        if (i !== index) {
          return row;
        }
        const nextRow = { ...row, [field]: value } as LabelModalRowInput;
        if (field === 'key') {
          delete nextRow.caseVariantResolution;
        }
        return nextRow;
      }),
    );
  };

  const setCaseVariantResolution = (index: number, resolution: LabelCaseVariantResolution) => {
    setRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, caseVariantResolution: resolution } : row)),
    );
  };

  const handleModalSubmit = async (_resource: V1VirtualMachine) => {
    setSubmitError(undefined);
    const merged: { labels: Record<string, string>; vm: V1VirtualMachine }[] = [];
    for (const targetVm of targetVms) {
      const result = buildLabelsFromModalRows(t, targetVm, rows);
      if (result.ok === false) {
        setSubmitError(result.error);
        return Promise.reject(new Error(result.error));
      }
      merged.push({ labels: result.labels, vm: targetVm });
    }

    if (onBulkLabelsSubmit) {
      await onBulkLabelsSubmit(merged);
    } else if (onSubmit) {
      await onSubmit(merged[0].labels);
    } else {
      return Promise.reject(
        new Error('AddLabelsModal: onSubmit or onBulkLabelsSubmit is required'),
      );
    }
    resetForm();
  };

  const canSubmit = useMemo(
    () => rows.some((row) => row.key.trim().length > 0 && row.value.trim().length > 0),
    [rows],
  );

  const labelsPreview = useMemo(() => buildLabelsFromModalRows(t, vm, rows), [rows, t, vm]);
  const overwriteWarnings =
    labelsPreview.ok === true && labelsPreview.overwrites.length > 0
      ? labelsPreview.overwrites
      : [];

  return (
    <TabModal
      headerText={t('Edit labels')}
      isDisabled={!canSubmit}
      isOpen={isOpen}
      obj={vm}
      onClose={handleClose}
      onSubmit={handleModalSubmit}
      submitBtnText={t('Edit labels')}
      submitBtnVariant={ButtonVariant.primary}
    >
      <Stack hasGutter>
        {submitError && (
          <StackItem>
            <Alert isInline title={submitError} variant={AlertVariant.danger} />
          </StackItem>
        )}
        {overwriteWarnings.length > 0 && (
          <StackItem>
            <Alert
              isInline
              title={t('Existing labels will be updated')}
              variant={AlertVariant.warning}
            >
              <List>
                {overwriteWarnings.map((o) => (
                  <ListItem key={`${o.physicalKey}-${o.newValue}`}>
                    {t('Label {{key}} will change from {{before}} to {{after}}.', {
                      after: o.newValue,
                      before: o.previousValue,
                      key: o.physicalKey,
                    })}
                  </ListItem>
                ))}
              </List>
            </Alert>
          </StackItem>
        )}
        {rows.map((row, index) => {
          const trimmedKey = row.key.trim();
          const canonical = findExistingLabelKeyCaseVariantOnVm(vm?.metadata?.labels, trimmedKey);
          const showCaseVariant =
            Boolean(trimmedKey) && Boolean(canonical) && canonical !== trimmedKey;

          return (
            <StackItem key={`label-row-${index}`}>
              <Stack hasGutter>
                <StackItem>
                  <Grid hasGutter>
                    <GridItem span={5}>
                      <FormGroup fieldId={`add-label-key-${index}`} label={t('Key')}>
                        <MetadataKeyTypeahead
                          dataTestId={`add-label-key-${index}`}
                          extraSessionKeys={sessionKeys}
                          inputId={`add-label-key-${index}`}
                          isSystemKey={isSystemLabelKey}
                          key={`add-label-key-${index}-${row.key}`}
                          onChange={(v) => updateRow(index, 'key', v)}
                          onSessionKeyAdd={onSessionKeyAdd}
                          predefinedKeys={PREDEFINED_VM_LABEL_KEYS}
                          resourceKeys={resourceLabelKeys}
                          selectedKey={row.key}
                        />
                      </FormGroup>
                    </GridItem>
                    <GridItem span={5}>
                      <FormGroup fieldId={`add-label-value-${index}`} label={t('Value')}>
                        <TextInput
                          aria-label={t('Value')}
                          data-test={`add-label-value-${index}`}
                          id={`add-label-value-${index}`}
                          onChange={(_, v) => updateRow(index, 'value', v)}
                          placeholder={t('value')}
                          value={row.value}
                        />
                      </FormGroup>
                    </GridItem>
                  </Grid>
                </StackItem>
                {showCaseVariant && canonical && (
                  <StackItem>
                    <LabelCaseVariantChoice
                      canonicalKey={canonical}
                      onChange={(r) => setCaseVariantResolution(index, r)}
                      rowIndex={index}
                      typedKey={trimmedKey}
                      value={row.caseVariantResolution}
                    />
                  </StackItem>
                )}
              </Stack>
            </StackItem>
          );
        })}
        <StackItem>
          <Button icon={<PlusCircleIcon />} isInline onClick={addRow} variant={ButtonVariant.link}>
            {t('Add another key-value pair')}
          </Button>
        </StackItem>
        {labelsTabHref && (
          <StackItem>
            <Button
              onClick={() => {
                handleClose();
                navigate(labelsTabHref);
              }}
              variant={ButtonVariant.link}
            >
              {t('View Labels and annotations')}
            </Button>
          </StackItem>
        )}
      </Stack>
    </TabModal>
  );
};

export default AddLabelsModal;
