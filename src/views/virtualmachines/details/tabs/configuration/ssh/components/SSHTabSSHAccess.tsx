import React, { FC } from 'react';

import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';
import DescriptionItem from '@kubevirt-utils/components/DescriptionItem/DescriptionItem';
import SearchItem from '@kubevirt-utils/components/SearchItem/SearchItem';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';

import SSHConnectFields from './SSHConnectFields';

type SSHTabSSHAccessProps = {
  isCustomizeInstanceType?: boolean;
  vm: V1VirtualMachine;
};

const SSHTabSSHAccess: FC<SSHTabSSHAccessProps> = ({ isCustomizeInstanceType, vm }) => {
  const { t } = useKubevirtTranslation();

  return (
    <DescriptionItem
      descriptionData={
        <SSHConnectFields isCustomizeInstanceType={isCustomizeInstanceType} vm={vm} />
      }
      data-test-id="ssh-access"
      descriptionHeader={<SearchItem id="ssh-access">{t('SSH access')}</SearchItem>}
    />
  );
};

export default SSHTabSSHAccess;
