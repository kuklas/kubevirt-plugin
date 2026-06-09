import React, { FC, ReactNode } from 'react';

import { IoK8sApiCoreV1Service } from '@kubevirt-ui-ext/kubevirt-api/kubernetes';
import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';

import ConsoleOverVirtctl from './components/ConsoleOverVirtctl';
import SSHCommand from './components/SSHCommand';

type SSHAccessProps = {
  isCustomizeInstanceType?: boolean;
  sshService: IoK8sApiCoreV1Service;
  sshServiceLoaded?: boolean;
  virtctlDescriptionHeader?: ReactNode;
  vm: V1VirtualMachine;
};

const SSHAccess: FC<SSHAccessProps> = ({
  isCustomizeInstanceType,
  sshService,
  sshServiceLoaded,
  virtctlDescriptionHeader,
  vm,
}) => (
  <>
    {!isCustomizeInstanceType && (
      <SSHCommand sshService={sshService} sshServiceLoaded={sshServiceLoaded} vm={vm} />
    )}
    <ConsoleOverVirtctl descriptionHeader={virtctlDescriptionHeader} vm={vm} />
  </>
);

export default SSHAccess;
