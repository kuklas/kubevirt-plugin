import React, { FC } from 'react';
import { Trans } from 'react-i18next';

import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';
import ExternalLink from '@kubevirt-utils/components/ExternalLink/ExternalLink';
import { getConsoleVirtctlCommand } from '@kubevirt-utils/components/SSHAccess/utils';
import { documentationURL } from '@kubevirt-utils/constants/documentation';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Grid, GridItem } from '@patternfly/react-core';

import './VirtctlSSHPopoverContent.scss';

type VirtctlSSHPopoverContentProps = {
  vm: V1VirtualMachine;
};

const VirtctlSSHPopoverContent: FC<VirtctlSSHPopoverContentProps> = ({ vm }) => {
  const { t } = useKubevirtTranslation();

  return (
    <>
      <Trans t={t}>
        <div>
          Open an SSH connection with the VM using the cluster API server. You must be able to
          access the API server and have virtctl command line tool installed.
        </div>
        <br />
        <div>
          For more details, see{' '}
          <ExternalLink href={documentationURL.VIRTCTL_CLI}>Installing virtctl</ExternalLink> in
          Getting started with OpenShift Virtualization.
        </div>
      </Trans>
      <br />
      <Grid>
        <GridItem span={2}>{t('Example: ')}</GridItem>
        <GridItem className="virtctl-ssh-popover__example" span={10}>
          {getConsoleVirtctlCommand(vm)}
        </GridItem>
      </Grid>
    </>
  );
};

export default VirtctlSSHPopoverContent;
