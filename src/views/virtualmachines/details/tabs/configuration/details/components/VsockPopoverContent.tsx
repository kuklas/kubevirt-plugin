import React, { FC } from 'react';

import ExternalLink from '@kubevirt-utils/components/ExternalLink/ExternalLink';
import { documentationURL } from '@kubevirt-utils/constants/documentation';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';

const VsockPopoverContent: FC = () => {
  const { t } = useKubevirtTranslation();

  return (
    <>
      <p>
        {t(
          'Attaches a virtio-vsock device for direct communication between the guest and host without a network interface.',
        )}
      </p>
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
