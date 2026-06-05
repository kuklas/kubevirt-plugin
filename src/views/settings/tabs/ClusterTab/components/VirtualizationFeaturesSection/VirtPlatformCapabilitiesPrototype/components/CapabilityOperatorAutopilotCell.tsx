import React, { FC, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import {
  Button,
  ButtonVariant,
  Flex,
  FlexItem,
  Label,
  Switch,
  Tooltip,
} from '@patternfly/react-core';
import { WarningTriangleIcon } from '@patternfly/react-icons';

import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import { CapabilityOperatorRow } from '../utils/getCapabilityOperatorOverview';
import { getOperatorAutopilotDisplay } from '../utils/getOperatorAutopilotDisplay';
import { resolveOperatorAutopilotEnabled } from '../utils/resolveOperatorAutopilotEnabled';
import { CapabilityInventoryItem } from '../utils/types';

import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';
import InsufficientPermissionsTooltip from './InsufficientPermissionsTooltip';

type CapabilityOperatorAutopilotCellProps = {
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  disabledAssets: Record<string, boolean>;
  onRequestOperatorOptOut: (target: OperatorAutopilotOptOutTarget) => void;
  operatorRow: CapabilityOperatorRow;
};

const CapabilityOperatorAutopilotCell: FC<CapabilityOperatorAutopilotCellProps> = ({
  canManageAutopilot,
  capability,
  disabledAssets,
  onRequestOperatorOptOut,
  operatorRow,
}) => {
  const { t } = useKubevirtTranslation();
  const { disabledOperatorsById, isGlobalAutopilotEnabled, setOperatorAutopilotEnabled } =
    useVirtPlatformCapabilitiesAutopilot();

  const disabledOperators = disabledOperatorsById?.[capability.id];
  const operatorAutopilotEnabled = resolveOperatorAutopilotEnabled(
    capability,
    operatorRow.operatorName,
    disabledOperators,
  );

  const autopilotDisplay = useMemo(
    () =>
      getOperatorAutopilotDisplay(
        capability,
        operatorRow.operatorName,
        operatorRow.status,
        operatorAutopilotEnabled,
        isGlobalAutopilotEnabled,
        disabledAssets,
        disabledOperators,
        t,
      ),
    [
      capability,
      disabledAssets,
      disabledOperators,
      isGlobalAutopilotEnabled,
      operatorAutopilotEnabled,
      operatorRow.operatorName,
      operatorRow.status,
      t,
    ],
  );

  if (operatorRow.status === 'missing') {
    return <span className="virt-platform-capability-table__action-muted">—</span>;
  }

  const isPaused = operatorRow.status === 'installing' || operatorRow.status === 'degraded';
  const capabilityAllowsAutopilot =
    capability.installStatus !== 'installing' && capability.installStatus !== 'degraded';

  if (!isGlobalAutopilotEnabled && capabilityAllowsAutopilot && !isPaused) {
    const switchControl = (
      <Switch
        onChange={(_event, checked) =>
          setOperatorAutopilotEnabled(capability.id, operatorRow.operatorName, checked)
        }
        aria-label={t('Autopilot for {{operator}}', { operator: operatorRow.label })}
        id={`virt-platform-autopilot-${capability.id}-${operatorRow.operatorName}`}
        isChecked={operatorAutopilotEnabled}
        isDisabled={!canManageAutopilot}
        label={operatorAutopilotEnabled ? t('On') : t('Off')}
      />
    );

    return (
      <InsufficientPermissionsTooltip showTooltip={!canManageAutopilot}>
        {switchControl}
      </InsufficientPermissionsTooltip>
    );
  }

  if (!capability.autopilotEnabled) {
    return <span className="virt-platform-capability-table__action-muted">—</span>;
  }

  const showOptOutAction =
    isGlobalAutopilotEnabled && operatorAutopilotEnabled && !isPaused && canManageAutopilot;

  return (
    <Flex alignItems={{ default: 'alignItemsCenter' }} gap={{ default: 'gapSm' }} wrap="wrap">
      <FlexItem>
        <Flex alignItems={{ default: 'alignItemsCenter' }} gap={{ default: 'gapXs' }}>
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
      </FlexItem>
      {!operatorAutopilotEnabled &&
        !isPaused &&
        canManageAutopilot &&
        capability.autopilotEnabled && (
          <FlexItem>
            <Button
              onClick={() =>
                setOperatorAutopilotEnabled(capability.id, operatorRow.operatorName, true)
              }
              variant={ButtonVariant.link}
            >
              {t('Allow autopilot')}
            </Button>
          </FlexItem>
        )}
      {showOptOutAction && (
        <FlexItem>
          <Button
            onClick={() =>
              onRequestOperatorOptOut({
                capability,
                operatorLabel: operatorRow.label,
                operatorName: operatorRow.operatorName,
              })
            }
            variant={ButtonVariant.link}
          >
            {t('Opt out of autopilot')}
          </Button>
        </FlexItem>
      )}
    </Flex>
  );
};

export default CapabilityOperatorAutopilotCell;
