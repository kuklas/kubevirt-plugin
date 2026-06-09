import React, { FC } from 'react';

import ExternalLink from '@kubevirt-utils/components/ExternalLink/ExternalLink';
import { documentationURL } from '@kubevirt-utils/constants/documentation';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { ClipboardCopy } from '@patternfly/react-core';

import { getVsockExampleCliCommand } from '../utils/vsock/getVsockExampleCliCommand';

const VsockPopoverContent: FC = () => {
  const { t } = useKubevirtTranslation();

  return (
    <>
      <p>
        {t(
          'Attaches a virtio-vsock device for direct communication between the guest and host without a network interface.',
        )}
      </p>
      <p>
        {t(
          'For example, use VSOCK to run guest commands when the virtual machine has no working network, including virtctl SSH without a Service or guest IP address.',
        )}
      </p>
      <p className="pf-v6-u-mt-md pf-v6-u-mb-sm">
        {t('Copy the command and run it in your terminal.')}
      </p>
      <ClipboardCopy
        clickTip={t('Copied')}
        data-test="vsock-example-cli-copy"
        hoverTip={t('Copy to clipboard')}
        isReadOnly
      >
        {getVsockExampleCliCommand()}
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

export default VsockPopoverContent;
