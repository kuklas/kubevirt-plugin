import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Label } from '@patternfly/react-core';
import { InfoCircleIcon } from '@patternfly/react-icons';

import { OperatorLifecycleStatus } from '../utils/getOperatorLifecycleDisplay';

type CapabilityOperatorLifecycleStatusLabelProps = {
  lifecycleStatus: OperatorLifecycleStatus;
};

const CapabilityOperatorLifecycleStatusLabel: FC<CapabilityOperatorLifecycleStatusLabelProps> = ({
  lifecycleStatus,
}) => {
  const { t } = useKubevirtTranslation();

  if (lifecycleStatus === 'none') {
    return <span className="virt-platform-capability-card__action-muted">—</span>;
  }

  if (lifecycleStatus === 'update-available') {
    return (
      <Label color="purple" icon={<InfoCircleIcon />} isCompact variant="outline">
        {t('Update available')}
      </Label>
    );
  }

  return (
    <Label color="green" isCompact variant="outline">
      {t('Up to date')}
    </Label>
  );
};

export default CapabilityOperatorLifecycleStatusLabel;
