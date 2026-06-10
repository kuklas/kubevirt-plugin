import React, { FC } from 'react';

import ExternalLink from '@kubevirt-utils/components/ExternalLink/ExternalLink';
import { documentationURL } from '@kubevirt-utils/constants/documentation';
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
      <div className="pf-v6-u-mt-md">
        <ExternalLink
          href={documentationURL.GUEST_COMMANDS_WITHOUT_NETWORK}
          text={t('Learn more')}
        />
      </div>
    </div>
  );
};

export default VsockPreviewPopoverContent;
