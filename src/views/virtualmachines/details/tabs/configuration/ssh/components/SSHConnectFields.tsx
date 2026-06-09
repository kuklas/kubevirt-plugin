import React, { FC } from 'react';

import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';
import SearchItem from '@kubevirt-utils/components/SearchItem/SearchItem';
import SSHAccess from '@kubevirt-utils/components/SSHAccess/SSHAccess';
import useSSHService from '@kubevirt-utils/components/SSHAccess/useSSHService';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { DescriptionList } from '@patternfly/react-core';

type SSHConnectFieldsProps = {
  isCustomizeInstanceType?: boolean;
  vm: V1VirtualMachine;
};

const SSHConnectFields: FC<SSHConnectFieldsProps> = ({ isCustomizeInstanceType, vm }) => {
  const { t } = useKubevirtTranslation();
  const [sshService, sshServiceLoaded] = useSSHService(vm);

  return (
    <DescriptionList>
      <SSHAccess
        virtctlDescriptionHeader={
          <SearchItem id="ssh-using-virtctl">{t('SSH using virtctl')}</SearchItem>
        }
        isCustomizeInstanceType={isCustomizeInstanceType}
        sshService={sshService}
        sshServiceLoaded={sshServiceLoaded}
        vm={vm}
      />
    </DescriptionList>
  );
};

export default SSHConnectFields;
