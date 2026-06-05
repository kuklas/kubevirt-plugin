import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Button, ButtonVariant, Tooltip } from '@patternfly/react-core';

import { CapabilityId, CapabilityInventoryItem } from '../utils/types';

import InsufficientPermissionsTooltip from './InsufficientPermissionsTooltip';

type CapabilityTableRowActionsProps = {
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  onAllowAutopilot: (id: CapabilityId) => void;
  onRequestOptOut: (capability: CapabilityInventoryItem) => void;
};

const CapabilityTableRowActions: FC<CapabilityTableRowActionsProps> = ({
  canManageAutopilot,
  capability,
  onAllowAutopilot,
  onRequestOptOut,
}) => {
  const { t } = useKubevirtTranslation();
  const isOperatorBlocked =
    capability.installStatus === 'installing' || capability.installStatus === 'degraded';
  const isManagedByAutopilot = capability.autopilotEnabled;

  if (isOperatorBlocked) {
    const tooltip =
      capability.installStatus === 'degraded'
        ? t('Resolve the failed operator before changing autopilot for this capability.')
        : t(
            'Wait for operators to finish installing before changing autopilot for this capability.',
          );

    return (
      <Tooltip content={tooltip}>
        <span className="virt-platform-capability-table__action-muted">—</span>
      </Tooltip>
    );
  }

  if (!canManageAutopilot) {
    return (
      <InsufficientPermissionsTooltip showTooltip>
        <span className="virt-platform-capability-table__action-muted">—</span>
      </InsufficientPermissionsTooltip>
    );
  }

  if (isManagedByAutopilot) {
    return (
      <Button onClick={() => onRequestOptOut(capability)} variant={ButtonVariant.link}>
        {t('Opt out of autopilot')}
      </Button>
    );
  }

  return (
    <Button onClick={() => onAllowAutopilot(capability.id)} variant={ButtonVariant.link}>
      {t('Allow autopilot')}
    </Button>
  );
};

export default CapabilityTableRowActions;
