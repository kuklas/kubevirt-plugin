import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Label } from '@patternfly/react-core';

import { CapabilityInstallStatus } from '../utils/types';

type CapabilityStatusLabelProps = {
  status: CapabilityInstallStatus;
  usingAlternativeSolution?: boolean;
};

/** Operator install state on the cluster (Operators column). */
const CapabilityStatusLabel: FC<CapabilityStatusLabelProps> = ({
  status,
  usingAlternativeSolution = false,
}) => {
  const { t } = useKubevirtTranslation();

  if (usingAlternativeSolution && status === 'missing') {
    return (
      <Label color="grey" isCompact>
        {t('Alternative solution')}
      </Label>
    );
  }

  const config: Record<
    CapabilityInstallStatus,
    { color: 'blue' | 'green' | 'orange' | 'red'; text: string }
  > = {
    degraded: { color: 'red', text: t('Failed') },
    healthy: { color: 'green', text: t('Installed') },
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
