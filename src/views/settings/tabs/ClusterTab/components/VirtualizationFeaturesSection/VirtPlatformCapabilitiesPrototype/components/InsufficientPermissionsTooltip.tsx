import React, { FC, ReactNode } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Tooltip } from '@patternfly/react-core';

type InsufficientPermissionsTooltipProps = {
  children: ReactNode;
  showTooltip: boolean;
};

const InsufficientPermissionsTooltip: FC<InsufficientPermissionsTooltipProps> = ({
  children,
  showTooltip,
}) => {
  const { t } = useKubevirtTranslation();

  if (!showTooltip) {
    return <>{children}</>;
  }

  return (
    <Tooltip content={t('Insufficient permissions')}>
      <span className="virt-platform-insufficient-permissions-tooltip">{children}</span>
    </Tooltip>
  );
};

export default InsufficientPermissionsTooltip;
