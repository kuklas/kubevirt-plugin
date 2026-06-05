import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Flex, FlexItem, Label, Switch, Tooltip } from '@patternfly/react-core';
import { WarningTriangleIcon } from '@patternfly/react-icons';

import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import { CapabilityAutopilotDisplay } from '../utils/getCapabilityAutopilotDisplay';
import { CapabilityInventoryItem } from '../utils/types';

import InsufficientPermissionsTooltip from './InsufficientPermissionsTooltip';

type CapabilityAutopilotCellProps = {
  autopilotDisplay: CapabilityAutopilotDisplay;
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  isGlobalAutopilotEnabled: boolean;
};

const CapabilityAutopilotCell: FC<CapabilityAutopilotCellProps> = ({
  autopilotDisplay,
  canManageAutopilot,
  capability,
  isGlobalAutopilotEnabled,
}) => {
  const { t } = useKubevirtTranslation();
  const { setAutopilotEnabled } = useVirtPlatformCapabilitiesAutopilot();

  if (capability.installStatus === 'missing') {
    return <span className="virt-platform-capability-table__action-muted">—</span>;
  }

  const isPaused =
    capability.installStatus === 'installing' || capability.installStatus === 'degraded';

  if (!isGlobalAutopilotEnabled && !isPaused) {
    const switchControl = (
      <Switch
        aria-label={t('Autopilot for {{capability}}', { capability: capability.title })}
        id={`virt-platform-autopilot-${capability.id}`}
        isChecked={capability.autopilotEnabled}
        isDisabled={!canManageAutopilot}
        label={capability.autopilotEnabled ? t('On') : t('Off')}
        onChange={(_event, checked) => setAutopilotEnabled(capability.id, checked)}
      />
    );

    return (
      <InsufficientPermissionsTooltip showTooltip={!canManageAutopilot}>
        {switchControl}
      </InsufficientPermissionsTooltip>
    );
  }

  return (
    <Flex
      alignItems={{ default: 'alignItemsCenter' }}
      className="virt-platform-capability-table__row-inline"
      gap={{ default: 'gapXs' }}
    >
      <FlexItem>
        <Label color={autopilotDisplay.color} isCompact>
          {autopilotDisplay.label}
        </Label>
      </FlexItem>
      {autopilotDisplay.requiresAttentionIcon && (
        <FlexItem>
          <Tooltip content={autopilotDisplay.expandedSummary}>
            <WarningTriangleIcon
              aria-label={autopilotDisplay.expandedSummary}
              className="virt-platform-capability-table__autopilot-attention-icon"
              color="var(--pf-t--global--icon--color--status--warning--default)"
            />
          </Tooltip>
        </FlexItem>
      )}
    </Flex>
  );
};

export default CapabilityAutopilotCell;
