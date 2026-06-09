import React, { FC, ReactNode } from 'react';

import ExternalLink from '@kubevirt-utils/components/ExternalLink/ExternalLink';
import { documentationURL } from '@kubevirt-utils/constants/documentation';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Tooltip } from '@patternfly/react-core';

type DisconnectedCatalogInstallTooltipProps = {
  children: ReactNode;
  showTooltip: boolean;
};

const DisconnectedCatalogInstallTooltip: FC<DisconnectedCatalogInstallTooltipProps> = ({
  children,
  showTooltip,
}) => {
  const { t } = useKubevirtTranslation();

  if (!showTooltip) {
    return <>{children}</>;
  }

  return (
    <Tooltip
      content={
        <>
          {t(
            'Complete the catalog verification checklist before you can install recommended operators.',
          )}{' '}
          <ExternalLink
            href={documentationURL.DISCONNECTED_OPERATOR_MIRRORING}
            text={t('Learn more')}
          />
        </>
      }
    >
      <span className="virt-platform-disconnected-catalog-install-tooltip">{children}</span>
    </Tooltip>
  );
};

export default DisconnectedCatalogInstallTooltip;
