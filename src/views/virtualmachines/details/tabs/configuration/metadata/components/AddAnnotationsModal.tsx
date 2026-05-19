import React, { FC, useCallback, useMemo, useState } from 'react';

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

import { buildAnnotationsFromModalRows } from '../utils/addAnnotationsModalSubmit';
import { isSystemAnnotationKey } from '../utils/labelMetadataUtils';
import { PREDEFINED_VM_ANNOTATION_KEYS } from '../utils/suggestedVmMetadataKeys';

import MetadataKeyTypeahead from './MetadataKeyTypeahead/MetadataKeyTypeahead';

type AnnotationRow = { key: string; value: string };

type AddAnnotationsModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (annotations: Record<string, string>) => Promise<void>;
  vm: V1VirtualMachine;
};

const AddAnnotationsModal: FC<AddAnnotationsModalProps> = ({ isOpen, onClose, onSubmit, vm }) => {
  const { t } = useKubevirtTranslation();
  const [rows, setRows] = useState<AnnotationRow[]>([{ key: '', value: '' }]);
  const [submitError, setSubmitError] = useState<string>();
  const [sessionKeys, setSessionKeys] = useState<string[]>([]);

  const resourceAnnotationKeys = useMemo(
    () => Object.keys(vm?.metadata?.annotations ?? {}).sort(),
    [vm?.metadata?.annotations],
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

  const updateRow = (index: number, field: keyof AnnotationRow, value: string) => {
    setRows((prev) => prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)));
  };

  const handleModalSubmit = async (_resource: V1VirtualMachine) => {
    setSubmitError(undefined);
    const result = buildAnnotationsFromModalRows(t, vm, rows);
    if (result.ok === false) {
      setSubmitError(result.error);
      return Promise.reject(new Error(result.error));
    }
    await onSubmit(result.annotations);
    resetForm();
  };

  const annotationsPreview = useMemo(
    () => buildAnnotationsFromModalRows(t, vm, rows),
    [rows, t, vm],
  );
  const overwriteWarnings =
    annotationsPreview.ok === true && annotationsPreview.overwrites.length > 0
      ? annotationsPreview.overwrites
      : [];

  const isSubmitDisabled = useMemo(() => {
    const hasCompleteRow = rows.some((row) => row.key.trim() !== '' && row.value.trim() !== '');
    const hasPartialRow = rows.some((row) => {
      const hasKey = row.key.trim() !== '';
      const hasValue = row.value.trim() !== '';
      return (hasKey || hasValue) && !(hasKey && hasValue);
    });
    return !hasCompleteRow || hasPartialRow;
  }, [rows]);

  return (
    <TabModal
      headerText={t('Add annotations')}
      isDisabled={isSubmitDisabled}
      isOpen={isOpen}
      obj={vm}
      onClose={handleClose}
      onSubmit={handleModalSubmit}
      submitBtnText={t('Add annotations')}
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
              title={t('Existing annotations will be updated')}
              variant={AlertVariant.warning}
            >
              <List>
                {overwriteWarnings.map((o) => (
                  <ListItem key={`${o.key}-${o.newValue}`}>
                    {t('Annotation {{key}} will change from {{before}} to {{after}}.', {
                      after: o.newValue,
                      before: o.previousValue,
                      key: o.key,
                    })}
                  </ListItem>
                ))}
              </List>
            </Alert>
          </StackItem>
        )}
        {rows.map((row, index) => (
          <StackItem key={`annotation-row-${index}`}>
            <Grid hasGutter>
              <GridItem span={5}>
                <FormGroup fieldId={`add-annotation-key-${index}`} label={t('Key')}>
                  <MetadataKeyTypeahead
                    dataTestId={`add-annotation-key-${index}`}
                    extraSessionKeys={sessionKeys}
                    inputId={`add-annotation-key-${index}`}
                    isSystemKey={isSystemAnnotationKey}
                    onChange={(v) => updateRow(index, 'key', v)}
                    onSessionKeyAdd={onSessionKeyAdd}
                    predefinedKeys={PREDEFINED_VM_ANNOTATION_KEYS}
                    resourceKeys={resourceAnnotationKeys}
                    selectedKey={row.key}
                  />
                </FormGroup>
              </GridItem>
              <GridItem span={5}>
                <FormGroup fieldId={`add-annotation-value-${index}`} label={t('Value')}>
                  <TextInput
                    aria-label={t('Value')}
                    data-test={`add-annotation-value-${index}`}
                    id={`add-annotation-value-${index}`}
                    onChange={(_, v) => updateRow(index, 'value', v)}
                    placeholder={t('Value')}
                    value={row.value}
                  />
                </FormGroup>
              </GridItem>
            </Grid>
          </StackItem>
        ))}
        <StackItem>
          <Button icon={<PlusCircleIcon />} isInline onClick={addRow} variant={ButtonVariant.link}>
            {t('Add another key-value pair')}
          </Button>
        </StackItem>
      </Stack>
    </TabModal>
  );
};

export default AddAnnotationsModal;
