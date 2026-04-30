import React, { FC } from 'react';

import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';
import FormGroupHelperText from '@kubevirt-utils/components/FormGroupHelperText/FormGroupHelperText';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { FormGroup, Spinner } from '@patternfly/react-core';
import { VirtualMachineRowFilterType } from '@virtualmachines/utils';

import { useAdvancedSearchField } from '../store/useAdvancedSearchStore';

import VmSearchLabelFilterBuilder from './VmSearchLabelFilterBuilder';

type LabelsFieldProps = {
  vms: V1VirtualMachine[];
  vmsLoaded: boolean;
};

const LabelsField: FC<LabelsFieldProps> = ({ vms, vmsLoaded }) => {
  const { t } = useKubevirtTranslation();
  const { setValue, value } = useAdvancedSearchField(VirtualMachineRowFilterType.Labels);

  if (!vmsLoaded) {
    return (
      <FormGroup label={t('Labels')}>
        <FormGroupHelperText>
          {t('Loading virtual machines to collect label suggestions.')}
        </FormGroupHelperText>
        <Spinner aria-label={t('Loading')} size="sm" />
      </FormGroup>
    );
  }

  return (
    <FormGroup label={t('Labels')}>
      <VmSearchLabelFilterBuilder setValue={setValue} value={value} vms={vms} />
    </FormGroup>
  );
};

export default LabelsField;
