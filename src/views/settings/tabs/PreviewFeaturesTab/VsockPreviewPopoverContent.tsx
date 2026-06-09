import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Content, ContentVariants } from '@patternfly/react-core';

const VsockPreviewPopoverContent: FC = () => {
  const { t } = useKubevirtTranslation();

  return (
    <div>
      <Content component={ContentVariants.h6}>{t('VSOCK')}</Content>
      <Content component={ContentVariants.p}>
        {t(
          'Attaches a virtio-vsock device for direct communication between the guest and host without a network interface.',
        )}
      </Content>
      <Content component={ContentVariants.p}>
        {t(
          'For example, use VSOCK to run guest commands when the virtual machine has no working network, including virtctl SSH without a Service or guest IP address.',
        )}
      </Content>
    </div>
  );
};

export default VsockPreviewPopoverContent;
