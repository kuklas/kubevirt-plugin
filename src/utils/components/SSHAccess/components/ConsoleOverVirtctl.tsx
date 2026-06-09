import React, { FC, ReactNode } from 'react';

import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';
import DescriptionItem from '@kubevirt-utils/components/DescriptionItem/DescriptionItem';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { getNamespace } from '@kubevirt-utils/resources/shared';
import useNamespaceUDN from '@kubevirt-utils/resources/udn/hooks/useNamespaceUDN';
import { getInterfaces, PASST_BINDING_NAME } from '@kubevirt-utils/resources/vm';
import { OLSPromptType } from '@lightspeed/utils/prompts';
import { getCluster } from '@multicluster/helpers/selectors';

import VirtctlDisabled from './VirtctlDisabled';
import VirtctlSSHCommandClipboardCopy from './VirtctlSSHCommandClipboardCopy';
import VirtctlSSHPopoverContent from './VirtctlSSHPopoverContent';

type ConsoleOverVirtctlProps = {
  descriptionHeader?: ReactNode;
  vm: V1VirtualMachine;
};

const ConsoleOverVirtctl: FC<ConsoleOverVirtctlProps> = ({ descriptionHeader, vm }) => {
  const { t } = useKubevirtTranslation();

  const [isNamespaceManagedByUDN] = useNamespaceUDN(getNamespace(vm));
  const usesPasst = getInterfaces(vm)?.some((iface) => iface?.binding?.name === PASST_BINDING_NAME);

  return (
    <DescriptionItem
      descriptionData={
        isNamespaceManagedByUDN && !usesPasst ? (
          <VirtctlDisabled cluster={getCluster(vm)} namespace={getNamespace(vm)} />
        ) : (
          <VirtctlSSHCommandClipboardCopy
            isNamespaceManagedByUDN={isNamespaceManagedByUDN}
            vm={vm}
          />
        )
      }
      bodyContent={<VirtctlSSHPopoverContent vm={vm} />}
      data-test-id="ssh-using-virtctl"
      descriptionHeader={descriptionHeader ?? t('SSH using virtctl')}
      isPopover
      olsObj={vm}
      promptType={OLSPromptType.SSH_USING_VIRTCTL}
    />
  );
};

export default ConsoleOverVirtctl;
