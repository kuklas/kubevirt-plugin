import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Content, ContentVariants, Stack, StackItem, Title } from '@patternfly/react-core';

import { CapabilityInventoryItem } from '../utils/types';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import CapabilityCard from './CapabilityCard';

type CapabilityInventoryCardGridProps = {
  canManageAutopilot: boolean;
  items: CapabilityInventoryItem[];
  onRequestManualControl: (capability: CapabilityInventoryItem) => void;
  onRequestViewConfiguration: (target: AssetConfigViewTarget) => void;
  onResumeEnforcement: (id: CapabilityInventoryItem['id']) => void;
};

const CapabilityInventoryCardGrid: FC<CapabilityInventoryCardGridProps> = ({
  canManageAutopilot,
  items,
  onRequestManualControl,
  onRequestViewConfiguration,
  onResumeEnforcement,
}) => {
  const { t } = useKubevirtTranslation();

  return (
    <Stack className="virt-platform-capabilities-card-layout" hasGutter>
      <StackItem className="virt-platform-capabilities-card-layout__part-intro">
        <Title headingLevel="h4">{t('Configured objects')}</Title>
        <Content component={ContentVariants.p}>
          {t(
            'When you install recommended operators for virtualization, OpenShift applies configured objects for each feature.',
          )}
        </Content>
      </StackItem>
      <StackItem>
        <div className="virt-platform-capabilities-grid">
          {items.map((capability) => (
            <CapabilityCard
              canManageAutopilot={canManageAutopilot}
              capability={capability}
              key={capability.id}
              onRequestManualControl={onRequestManualControl}
              onRequestViewConfiguration={onRequestViewConfiguration}
              onResumeEnforcement={onResumeEnforcement}
            />
          ))}
        </div>
      </StackItem>
      <StackItem>
        <Content component={ContentVariants.small}>
          {t(
            'Installed operators stay on the cluster. Taking manual control does not remove them.',
          )}
        </Content>
      </StackItem>
    </Stack>
  );
};

export default CapabilityInventoryCardGrid;
