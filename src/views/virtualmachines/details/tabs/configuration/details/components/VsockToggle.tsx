import React, { FC, useEffect, useState } from 'react';

import { VirtualMachineModel } from '@kubevirt-ui-ext/kubevirt-api/console';
import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { asAccessReview } from '@kubevirt-utils/resources/shared';
import { K8sVerb } from '@openshift-console/dynamic-plugin-sdk';
import { Switch } from '@patternfly/react-core';
import { useFleetAccessReview } from '@stolostron/multicluster-sdk';

import { isVsockEnabled } from '../utils/vsock/isVsockEnabled';
import { updateVsockEnabled } from '../utils/vsock/updateVsockEnabled';

type VsockToggleProps = {
  isFeatureAvailable: boolean;
  vm: V1VirtualMachine;
};

const VsockToggle: FC<VsockToggleProps> = ({ isFeatureAvailable, vm }) => {
  const { t } = useKubevirtTranslation();
  const accessReview = asAccessReview(VirtualMachineModel, vm, 'update' as K8sVerb);
  const [canUpdateVM] = useFleetAccessReview(accessReview || {});
  const enabled = isVsockEnabled(vm);
  const [isChecked, setIsChecked] = useState(enabled);

  useEffect(() => {
    setIsChecked(enabled);
  }, [enabled]);

  const onChange = async (_event: React.FormEvent<HTMLInputElement>, checked: boolean) => {
    if (!isFeatureAvailable) {
      return;
    }

    setIsChecked(checked);

    try {
      await updateVsockEnabled(vm, checked);
    } catch {
      setIsChecked(enabled);
    }
  };

  return (
    <Switch
      aria-label={t('Enable VSOCK')}
      data-test="vsock-toggle"
      id={`vsock-${vm?.metadata?.uid}`}
      isChecked={isChecked}
      isDisabled={!canUpdateVM || !isFeatureAvailable}
      onChange={onChange}
    />
  );
};

export default VsockToggle;
