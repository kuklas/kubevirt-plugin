import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Label } from '@patternfly/react-core';

import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';

/** Shown in the section header when Platform capabilities is collapsed. */
const PlatformManagementModeSummary: FC = () => {
  const { t } = useKubevirtTranslation();
  const { isGlobalAutopilotEnabled } = useVirtPlatformCapabilitiesAutopilot();

  return (
    <Label
      className="virt-platform-management-mode-summary"
      color={isGlobalAutopilotEnabled ? 'green' : 'grey'}
      isCompact
    >
      {isGlobalAutopilotEnabled ? t('Autopilot managed') : t('Manual configuration')}
    </Label>
  );
};

export default PlatformManagementModeSummary;
