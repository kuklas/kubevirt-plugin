import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Label, Switch } from '@patternfly/react-core';

import { CapabilityId, CapabilityInventoryItem } from '../utils/types';

import InsufficientPermissionsTooltip from './InsufficientPermissionsTooltip';

type CapabilityCardAutopilotStatusProps = {
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  isGlobalAutopilotEnabled: boolean;
  onAutopilotChange: (id: CapabilityId, enabled: boolean) => void;
};

const CapabilityCardAutopilotStatus: FC<CapabilityCardAutopilotStatusProps> = ({
  canManageAutopilot,
  capability,
  isGlobalAutopilotEnabled,
  onAutopilotChange,
}) => {
  const { t } = useKubevirtTranslation();
  const isManagedByAutopilot = capability.autopilotEnabled;
  const isPaused =
    capability.installStatus === 'installing' || capability.installStatus === 'degraded';
  const isPerCapabilityControl = !isGlobalAutopilotEnabled && !isPaused;
  const isSwitchDisabled = !canManageAutopilot || isPaused || isGlobalAutopilotEnabled;
  const showPermissionTooltip = !canManageAutopilot && isPerCapabilityControl;

  const switchLabel = (() => {
    if (isGlobalAutopilotEnabled) {
      return t('Managed by autopilot');
    }
    return isManagedByAutopilot ? t('Enabled manually') : t('Manual configuration');
  })();

  if (isPaused) {
    return (
      <Label color="grey" isCompact>
        {t('Autopilot unavailable')}
      </Label>
    );
  }

  const capabilitySwitch = (
    <Switch
      aria-label={t('Autopilot for {{capability}}', { capability: capability.title })}
      id={`virt-platform-autopilot-${capability.id}`}
      isChecked={isManagedByAutopilot}
      isDisabled={isSwitchDisabled}
      label={switchLabel}
      onChange={(_event, checked) => onAutopilotChange(capability.id, checked)}
    />
  );

  return (
    <InsufficientPermissionsTooltip showTooltip={showPermissionTooltip}>
      {capabilitySwitch}
    </InsufficientPermissionsTooltip>
  );
};

export default CapabilityCardAutopilotStatus;
