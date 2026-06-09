import React, { FC } from 'react';

import ExternalLink from '@kubevirt-utils/components/ExternalLink/ExternalLink';
import { documentationURL } from '@kubevirt-utils/constants/documentation';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { ClipboardCopy } from '@patternfly/react-core';

import { getGuestCommandCliCommand } from '../utils/getGuestCommandCliCommand';

const GuestCommandsPopoverContent: FC = () => {
  const { t } = useKubevirtTranslation();

  return (
    <>
      <p>
        {t(
          'Use when the virtual machine has no working network. Runs commands in the guest through a direct channel and does not require a Service or guest IP address.',
        )}
      </p>
      <p className="pf-v6-u-mt-md pf-v6-u-mb-sm">
        {t('Copy the command and run it in your terminal.')}
      </p>
      <ClipboardCopy
        clickTip={t('Copied')}
        data-test="guest-command-cli-copy"
        hoverTip={t('Copy to clipboard')}
        isReadOnly
      >
        {getGuestCommandCliCommand()}
      </ClipboardCopy>
      <div className="pf-v6-u-mt-md">
        <ExternalLink
          href={documentationURL.GUEST_COMMANDS_WITHOUT_NETWORK}
          text={t('Learn more')}
        />
      </div>
    </>
  );
};

export default GuestCommandsPopoverContent;
