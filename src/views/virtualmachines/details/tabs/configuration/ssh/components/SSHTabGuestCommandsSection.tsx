import React, { FC, useMemo } from 'react';

import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';
import DescriptionItem from '@kubevirt-utils/components/DescriptionItem/DescriptionItem';
import SearchItem from '@kubevirt-utils/components/SearchItem/SearchItem';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { DescriptionList, FormHelperText } from '@patternfly/react-core';

import { getGuestCommandAvailability } from '../utils/getGuestCommandAvailability';
import { isGuestCommandsWithoutNetworkEnabled } from '../utils/isGuestCommandsWithoutNetworkEnabled';

import GuestCommandsPopoverContent from './GuestCommandsPopoverContent';
import GuestCommandsToggle from './GuestCommandsToggle';

type SSHTabGuestCommandsSectionProps = {
  vm: V1VirtualMachine;
};

const SSHTabGuestCommandsSection: FC<SSHTabGuestCommandsSectionProps> = ({ vm }) => {
  const { t } = useKubevirtTranslation();
  const isEnabled = useMemo(() => isGuestCommandsWithoutNetworkEnabled(vm), [vm]);
  const availability = useMemo(() => getGuestCommandAvailability(vm), [vm]);

  const prerequisiteMessage = useMemo(() => {
    if (!isEnabled) {
      return undefined;
    }

    if (availability === 'vm-not-running') {
      return t('Start the virtual machine to run commands.');
    }

    if (availability === 'guest-agent-required') {
      return t('Requires QEMU guest agent to run commands.');
    }

    return undefined;
  }, [availability, isEnabled, t]);

  return (
    <DescriptionList className="virt-ssh-tab__guest-commands">
      <DescriptionItem
        descriptionData={
          <>
            <GuestCommandsToggle vm={vm} />
            {prerequisiteMessage && (
              <FormHelperText className="virt-ssh-tab__guest-command-prerequisite">
                {prerequisiteMessage}
              </FormHelperText>
            )}
          </>
        }
        descriptionHeader={
          <SearchItem id="run-commands-without-network">
            {t('Run commands without network (VSOCK)')}
          </SearchItem>
        }
        bodyContent={<GuestCommandsPopoverContent />}
        data-test-id="guest-commands-without-network"
        isPopover
        olsObj={vm}
      />
    </DescriptionList>
  );
};

export default SSHTabGuestCommandsSection;
