import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Content, ContentVariants, Stack, StackItem, Title } from '@patternfly/react-core';

import { getCapabilityInstallSectionText } from '../utils/getCapabilityInstallSectionText';
import { CapabilityInventoryItem } from '../utils/types';

import CapabilityStatusLabel from './CapabilityStatusLabel';

type CapabilityCardInstallSectionProps = {
  capability: CapabilityInventoryItem;
};

const CapabilityCardInstallSection: FC<CapabilityCardInstallSectionProps> = ({ capability }) => {
  const { t } = useKubevirtTranslation();
  const installText = getCapabilityInstallSectionText(capability.installStatus, t);

  return (
    <Stack className="virt-platform-capability-card__section" hasGutter>
      <StackItem>
        <Title className="virt-platform-capability-card__section-label" headingLevel="h6">
          {t('Configured objects')}
        </Title>
      </StackItem>
      <StackItem>
        <CapabilityStatusLabel status={capability.installStatus} />
      </StackItem>
      <StackItem>
        <Content
          className="virt-platform-capability-card__section-text"
          component={ContentVariants.small}
        >
          {installText}
        </Content>
      </StackItem>
    </Stack>
  );
};

export default CapabilityCardInstallSection;
