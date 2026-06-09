import React, { FC, useEffect, useState } from 'react';

import { VirtualMachineModel } from '@kubevirt-ui-ext/kubevirt-api/console';
import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { asAccessReview } from '@kubevirt-utils/resources/shared';
import { K8sVerb } from '@openshift-console/dynamic-plugin-sdk';
import { Switch } from '@patternfly/react-core';
import { useFleetAccessReview } from '@stolostron/multicluster-sdk';

import { isGuestCommandsWithoutNetworkEnabled } from '../utils/isGuestCommandsWithoutNetworkEnabled';
import { updateGuestCommandsWithoutNetwork } from '../utils/updateGuestCommandsWithoutNetwork';

type GuestCommandsToggleProps = {
  vm: V1VirtualMachine;
};

const GuestCommandsToggle: FC<GuestCommandsToggleProps> = ({ vm }) => {
  const { t } = useKubevirtTranslation();
  const accessReview = asAccessReview(VirtualMachineModel, vm, 'update' as K8sVerb);
  const [canUpdateVM] = useFleetAccessReview(accessReview || {});
  const isEnabled = isGuestCommandsWithoutNetworkEnabled(vm);
  const [isChecked, setIsChecked] = useState(isEnabled);

  useEffect(() => {
    setIsChecked(isEnabled);
  }, [isEnabled]);

  const onChange = async (_event: React.FormEvent<HTMLInputElement>, checked: boolean) => {
    setIsChecked(checked);

    try {
      await updateGuestCommandsWithoutNetwork(vm, checked);
    } catch {
      setIsChecked(isEnabled);
    }
  };

  return (
    <Switch
      aria-label={t('Run commands without network (VSOCK)')}
      data-test="guest-commands-toggle"
      id={`guest-commands-without-network-${vm?.metadata?.uid}`}
      isChecked={isChecked}
      isDisabled={!canUpdateVM}
      onChange={onChange}
    />
  );
};

export default GuestCommandsToggle;
