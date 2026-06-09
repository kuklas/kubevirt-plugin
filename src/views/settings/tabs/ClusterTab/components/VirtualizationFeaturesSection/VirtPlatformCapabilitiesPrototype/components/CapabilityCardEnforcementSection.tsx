import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import {
  Button,
  ButtonVariant,
  Content,
  ContentVariants,
  Stack,
  StackItem,
} from '@patternfly/react-core';

import { getCapabilityEnforcementDisplay } from '../utils/getCapabilityEnforcementDisplay';
import { CapabilityId, CapabilityInventoryItem } from '../utils/types';
import { useCapabilityManagedOperatorCounts } from '../utils/useCapabilityManagedOperatorCounts';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityCardEnforcedAssetsList from './CapabilityCardEnforcedAssetsList';
import CapabilityEnforcementStatusDisplay from './CapabilityEnforcementStatusDisplay';
import InsufficientPermissionsTooltip from './InsufficientPermissionsTooltip';

type CapabilityCardEnforcementSectionProps = {
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestViewConfiguration: (target: AssetConfigViewTarget) => void;
  onResumeEnforcement: (id: CapabilityId) => void;
};

const CapabilityCardEnforcementSection: FC<CapabilityCardEnforcementSectionProps> = ({
  canManageAutopilot,
  capability,
  onRequestAssetOptOut,
  onRequestViewConfiguration,
  onResumeEnforcement,
}) => {
  const { t } = useKubevirtTranslation();
  const managedOperatorCounts = useCapabilityManagedOperatorCounts(capability);
  const display = getCapabilityEnforcementDisplay(capability, t, managedOperatorCounts);
  const isAttentionState = display.state === 'not-enforced';

  const resumeControl =
    display.action === 'resume' && canManageAutopilot ? (
      <Button onClick={() => onResumeEnforcement(capability.id)} variant={ButtonVariant.link}>
        {t('Use managed configuration')}
      </Button>
    ) : null;

  const permissionMuted =
    display.action === 'resume' && !canManageAutopilot ? (
      <InsufficientPermissionsTooltip showTooltip>
        <span className="virt-platform-capability-card__action-muted">—</span>
      </InsufficientPermissionsTooltip>
    ) : null;

  return (
    <Stack
      className={`virt-platform-capability-card__enforcement${
        isAttentionState ? ' virt-platform-capability-card__enforcement--attention' : ''
      }`}
      hasGutter
    >
      <StackItem>
        <CapabilityEnforcementStatusDisplay display={display} />
      </StackItem>
      {display.helpText && !display.showHelp && (
        <StackItem>
          <Content
            className="virt-platform-capability-card__section-text"
            component={ContentVariants.small}
          >
            {display.helpText}
          </Content>
        </StackItem>
      )}
      {(resumeControl || permissionMuted) && (
        <StackItem>{resumeControl ?? permissionMuted}</StackItem>
      )}
      <StackItem>
        <CapabilityCardEnforcedAssetsList
          canManageAutopilot={canManageAutopilot}
          capability={capability}
          onRequestAssetOptOut={onRequestAssetOptOut}
          onRequestViewConfiguration={onRequestViewConfiguration}
        />
      </StackItem>
    </Stack>
  );
};

export default CapabilityCardEnforcementSection;
