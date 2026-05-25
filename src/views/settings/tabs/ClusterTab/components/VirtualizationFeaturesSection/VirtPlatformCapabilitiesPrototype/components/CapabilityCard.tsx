import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import {
  Card,
  CardBody,
  CardFooter,
  CardTitle,
  Content,
  ContentVariants,
  Flex,
  FlexItem,
  Stack,
  StackItem,
} from '@patternfly/react-core';

import { getCapabilityStatusExplanation } from '../utils/getCapabilityStatusExplanation';
import { CapabilityId, CapabilityInventoryItem } from '../utils/types';

import CapabilityCardAutopilotStatus from './CapabilityCardAutopilotStatus';
import CapabilityCardHelpIcon from './CapabilityCardHelpIcon';
import CapabilityStatusLabel from './CapabilityStatusLabel';

type CapabilityCardProps = {
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  isGlobalAutopilotEnabled: boolean;
  onAutopilotChange: (id: CapabilityId, enabled: boolean) => void;
};

const CapabilityCard: FC<CapabilityCardProps> = ({
  canManageAutopilot,
  capability,
  isGlobalAutopilotEnabled,
  onAutopilotChange,
}) => {
  const { t } = useKubevirtTranslation();
  const statusExplanation = getCapabilityStatusExplanation(capability.installStatus, t);

  return (
    <Card className="virt-platform-capability-card" isCompact isFullHeight variant="secondary">
      <CardTitle className="virt-platform-capability-card__title">
        <Flex
          alignItems={{ default: 'alignItemsCenter' }}
          className="virt-platform-capability-card__title-row"
          gap={{ default: 'gapSm' }}
        >
          <FlexItem className="virt-platform-capability-card__title-text">
            {capability.title}
          </FlexItem>
          <FlexItem shrink={{ default: 'shrink' }}>
            <CapabilityCardHelpIcon capability={capability} />
          </FlexItem>
        </Flex>
        <CapabilityStatusLabel status={capability.installStatus} />
      </CardTitle>
      <CardBody className="virt-platform-capability-card__body">
        <Stack hasGutter>
          <StackItem>{capability.description}</StackItem>
          {statusExplanation && (
            <StackItem>
              <Content
                className="virt-platform-capability-card__status-explanation"
                component={ContentVariants.small}
              >
                {statusExplanation}
              </Content>
            </StackItem>
          )}
        </Stack>
      </CardBody>
      <CardFooter>
        <CapabilityCardAutopilotStatus
          canManageAutopilot={canManageAutopilot}
          capability={capability}
          isGlobalAutopilotEnabled={isGlobalAutopilotEnabled}
          onAutopilotChange={onAutopilotChange}
        />
      </CardFooter>
    </Card>
  );
};

export default CapabilityCard;
