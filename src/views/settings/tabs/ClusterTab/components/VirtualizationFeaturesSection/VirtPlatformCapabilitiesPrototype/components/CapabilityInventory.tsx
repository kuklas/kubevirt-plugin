import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Content, ContentVariants, Skeleton, Stack, StackItem } from '@patternfly/react-core';

import { getCapabilitySummaryText } from '../utils/getCapabilitySummaryText';
import { useCapabilityInventory } from '../utils/useCapabilityInventory';

import CapabilityCard from './CapabilityCard';

const CapabilityInventory: FC = () => {
  const { t } = useKubevirtTranslation();
  const { canManageAutopilot, isGlobalAutopilotEnabled, items, loaded, setAutopilotEnabled } =
    useCapabilityInventory();

  if (!loaded) {
    return <Skeleton height="200px" width="100%" />;
  }

  const summaryText = getCapabilitySummaryText(items, isGlobalAutopilotEnabled, t);

  return (
    <Stack hasGutter>
      <StackItem>
        <Content className="virt-platform-capabilities-summary" component={ContentVariants.p}>
          {summaryText}
        </Content>
      </StackItem>
      <StackItem>
        <div className="virt-platform-capabilities-grid">
          {items.map((capability) => (
            <CapabilityCard
              canManageAutopilot={canManageAutopilot}
              capability={capability}
              isGlobalAutopilotEnabled={isGlobalAutopilotEnabled}
              key={capability.id}
              onAutopilotChange={setAutopilotEnabled}
            />
          ))}
        </div>
      </StackItem>
      <StackItem>
        <Content component={ContentVariants.small}>
          {t(
            'Installed capabilities stay on the cluster. Turning off autopilot does not remove operators.',
          )}
        </Content>
      </StackItem>
    </Stack>
  );
};

export default CapabilityInventory;
