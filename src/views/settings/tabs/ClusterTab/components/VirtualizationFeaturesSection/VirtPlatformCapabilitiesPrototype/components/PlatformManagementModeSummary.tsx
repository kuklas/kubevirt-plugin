import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Label, Tooltip } from '@patternfly/react-core';
import { LockIcon } from '@patternfly/react-icons';

/** Shown in the section header when Recommended virtualization features is collapsed. */
const PlatformManagementModeSummary: FC = () => {
  const { t } = useKubevirtTranslation();

  return (
    <Tooltip content={t('Autopilot is always on for this cluster')}>
      <Label
        className="virt-platform-management-mode-summary"
        color="green"
        icon={<LockIcon />}
        isCompact
      >
        {t('Autopilot on')}
      </Label>
    </Tooltip>
  );
};

export default PlatformManagementModeSummary;
