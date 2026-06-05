import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Button, ButtonVariant, Flex, FlexItem } from '@patternfly/react-core';

import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';

import AutopilotHelpIcon from './AutopilotHelpIcon';
import InsufficientPermissionsTooltip from './InsufficientPermissionsTooltip';

type GlobalAutopilotControlProps = {
  canManageAutopilot: boolean;
  manualAutopilotOperatorCount: number;
  onRequestGlobalOptOut: () => void;
};

const GlobalAutopilotControl: FC<GlobalAutopilotControlProps> = ({
  canManageAutopilot,
  manualAutopilotOperatorCount,
  onRequestGlobalOptOut,
}) => {
  const { t } = useKubevirtTranslation();
  const { isGlobalAutopilotEnabled, setGlobalAutopilotEnabled } =
    useVirtPlatformCapabilitiesAutopilot();

  const statusLabel = isGlobalAutopilotEnabled ? t('Autopilot (ON)') : t('Autopilot (OFF)');
  const showPartialHint = !isGlobalAutopilotEnabled && manualAutopilotOperatorCount > 0;
  const partialHint = showPartialHint
    ? t('{{count}} operator on autopilot', {
        count: manualAutopilotOperatorCount,
      })
    : null;

  if (!canManageAutopilot) {
    return (
      <Flex
        alignItems={{ default: 'alignItemsCenter' }}
        className="virt-platform-global-autopilot-control"
        gap={{ default: 'gapSm' }}
        wrap="wrap"
      >
        <InsufficientPermissionsTooltip showTooltip>
          <FlexItem>{statusLabel}</FlexItem>
        </InsufficientPermissionsTooltip>
        {partialHint && (
          <FlexItem className="virt-platform-global-autopilot-control__partial-hint">
            {partialHint}
          </FlexItem>
        )}
      </Flex>
    );
  }

  return (
    <Flex
      alignItems={{ default: 'alignItemsCenter' }}
      className="virt-platform-global-autopilot-control"
      gap={{ default: 'gapSm' }}
      wrap="wrap"
    >
      <FlexItem>{statusLabel}</FlexItem>
      {partialHint && (
        <FlexItem className="virt-platform-global-autopilot-control__partial-hint">
          {partialHint}
        </FlexItem>
      )}
      <FlexItem shrink={{ default: 'shrink' }}>
        <AutopilotHelpIcon showPartialAutopilotHint={showPartialHint} />
      </FlexItem>
      {isGlobalAutopilotEnabled ? (
        <FlexItem>
          <Button onClick={onRequestGlobalOptOut} variant={ButtonVariant.link}>
            {t('Opt out of autopilot')}
          </Button>
        </FlexItem>
      ) : (
        <FlexItem>
          <Button
            data-test="virt-platform-global-autopilot-allow"
            onClick={() => setGlobalAutopilotEnabled(true)}
            variant={ButtonVariant.link}
          >
            {t('Allow autopilot')}
          </Button>
        </FlexItem>
      )}
    </Flex>
  );
};

export default GlobalAutopilotControl;
