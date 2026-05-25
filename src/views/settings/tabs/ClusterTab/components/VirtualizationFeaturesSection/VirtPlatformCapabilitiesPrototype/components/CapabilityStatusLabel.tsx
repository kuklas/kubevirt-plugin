import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Label } from '@patternfly/react-core';

import { CapabilityInstallStatus } from '../utils/types';

type CapabilityStatusLabelProps = {
  status: CapabilityInstallStatus;
};

const CapabilityStatusLabel: FC<CapabilityStatusLabelProps> = ({ status }) => {
  const { t } = useKubevirtTranslation();

  const config: Record<
    CapabilityInstallStatus,
    { color: 'blue' | 'green' | 'grey' | 'orange' | 'red'; text: string }
  > = {
    degraded: { color: 'red', text: t('Needs attention') },
    healthy: { color: 'green', text: t('Active') },
    installing: { color: 'blue', text: t('Installing') },
    missing: { color: 'orange', text: t('Not installed') },
  };

  const { color, text } = config[status];

  return (
    <Label color={color} isCompact>
      {text}
    </Label>
  );
};

export default CapabilityStatusLabel;
