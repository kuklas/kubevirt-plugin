import React, { FC } from 'react';

import {
  Card,
  CardBody,
  CardTitle,
  Divider,
  Flex,
  FlexItem,
  Stack,
  StackItem,
} from '@patternfly/react-core';

import { shouldShowCapabilityEnforcementSection } from '../utils/getCapabilityEnforcementDisplay';
import { CapabilityId, CapabilityInventoryItem } from '../utils/types';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityCardActionsMenu from './CapabilityCardActionsMenu';
import CapabilityCardEnforcementSection from './CapabilityCardEnforcementSection';
import CapabilityCardHelpIcon from './CapabilityCardHelpIcon';
import CapabilityCardInstallSection from './CapabilityCardInstallSection';
import CapabilityFeatureDescription from './CapabilityFeatureDescription';

type CapabilityCardProps = {
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  onRequestAssetOptOut?: (target: AssetAutopilotOptOutTarget) => void;
  onRequestManualControl: (capability: CapabilityInventoryItem) => void;
  onRequestViewConfiguration: (target: AssetConfigViewTarget) => void;
  onResumeEnforcement: (id: CapabilityId) => void;
};

const CapabilityCard: FC<CapabilityCardProps> = ({
  canManageAutopilot,
  capability,
  onRequestAssetOptOut = () => undefined,
  onRequestManualControl,
  onRequestViewConfiguration,
  onResumeEnforcement,
}) => {
  const showEnforcement = shouldShowCapabilityEnforcementSection(capability);

  return (
    <Card className="virt-platform-capability-card" isCompact isFullHeight variant="secondary">
      <CardTitle className="virt-platform-capability-card__title">
        <Flex
          alignItems={{ default: 'alignItemsCenter' }}
          className="virt-platform-capability-card__title-row"
          gap={{ default: 'gapSm' }}
        >
          <FlexItem
            className="virt-platform-capability-card__title-text"
            grow={{ default: 'grow' }}
          >
            {capability.title}
          </FlexItem>
          <FlexItem shrink={{ default: 'shrink' }}>
            <CapabilityCardHelpIcon capability={capability} />
          </FlexItem>
          <FlexItem shrink={{ default: 'shrink' }}>
            <CapabilityCardActionsMenu
              canManageAutopilot={canManageAutopilot}
              capability={capability}
              onRequestManualControl={onRequestManualControl}
            />
          </FlexItem>
        </Flex>
      </CardTitle>
      <CardBody className="virt-platform-capability-card__body">
        <Stack hasGutter>
          <StackItem>
            <CapabilityFeatureDescription capability={capability} />
          </StackItem>
          <StackItem>
            <CapabilityCardInstallSection capability={capability} />
          </StackItem>
        </Stack>
        {showEnforcement && (
          <>
            <Divider className="virt-platform-capability-card__section-divider" />
            <CapabilityCardEnforcementSection
              canManageAutopilot={canManageAutopilot}
              capability={capability}
              onRequestAssetOptOut={onRequestAssetOptOut}
              onRequestViewConfiguration={onRequestViewConfiguration}
              onResumeEnforcement={onResumeEnforcement}
            />
          </>
        )}
      </CardBody>
    </Card>
  );
};

export default CapabilityCard;
