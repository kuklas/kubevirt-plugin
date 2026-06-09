import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Content, ContentVariants, Stack, StackItem, Title } from '@patternfly/react-core';

import { CapabilityId, CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityInventoryTable from './CapabilityInventoryTable';
import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';

type CapabilityEnforcementInventoryProps = {
  canManageAutopilot: boolean;
  items: CapabilityInventoryItem[];
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestManualControl: (capability: CapabilityInventoryItem) => void;
  onRequestOperatorUninstall: (target: OperatorUninstallTarget) => void;
  onRequestUninstallAll: (capability: CapabilityInventoryItem) => void;
  onRequestViewConfiguration: (target: AssetConfigViewTarget) => void;
  onResumeEnforcement: (id: CapabilityId) => void;
};

const CapabilityEnforcementInventory: FC<CapabilityEnforcementInventoryProps> = ({
  canManageAutopilot,
  items,
  onRequestAssetOptOut,
  onRequestManualControl,
  onRequestOperatorUninstall,
  onRequestUninstallAll,
  onRequestViewConfiguration,
  onResumeEnforcement,
}) => {
  const { t } = useKubevirtTranslation();

  const noopOperatorOptOut = (_target: OperatorAutopilotOptOutTarget) => undefined;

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
        <CapabilityInventoryTable
          canManageAutopilot={canManageAutopilot}
          copyVariant="enforcement"
          items={items}
          onAllowAutopilot={onResumeEnforcement}
          onRequestAssetOptOut={onRequestAssetOptOut}
          onRequestManualControl={onRequestManualControl}
          onRequestOperatorOptOut={noopOperatorOptOut}
          onRequestOperatorUninstall={onRequestOperatorUninstall}
          onRequestOptOut={onRequestManualControl}
          onRequestUninstallAll={onRequestUninstallAll}
          onRequestViewConfiguration={onRequestViewConfiguration}
          onResumeEnforcement={onResumeEnforcement}
        />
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

export default CapabilityEnforcementInventory;
