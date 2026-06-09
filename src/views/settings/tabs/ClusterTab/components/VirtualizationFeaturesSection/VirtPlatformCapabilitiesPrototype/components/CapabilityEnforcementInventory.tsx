import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Content, ContentVariants, Stack, StackItem } from '@patternfly/react-core';

import { CapabilityId, CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityInventoryTable from './CapabilityInventoryTable';
import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';

type CapabilityEnforcementInventoryProps = {
  canManageAutopilot: boolean;
  inventorySearch?: string;
  items: CapabilityInventoryItem[];
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestManualControl: (capability: CapabilityInventoryItem) => void;
  onRequestOperatorOptOut: (target: OperatorAutopilotOptOutTarget) => void;
  onRequestOperatorUninstall: (target: OperatorUninstallTarget) => void;
  onRequestUninstallAll: (capability: CapabilityInventoryItem) => void;
  onRequestViewConfiguration: (target: AssetConfigViewTarget) => void;
  onResumeEnforcement: (id: CapabilityId) => void;
};

const CapabilityEnforcementInventory: FC<CapabilityEnforcementInventoryProps> = ({
  canManageAutopilot,
  inventorySearch = '',
  items,
  onRequestAssetOptOut,
  onRequestManualControl,
  onRequestOperatorOptOut,
  onRequestOperatorUninstall,
  onRequestUninstallAll,
  onRequestViewConfiguration,
  onResumeEnforcement,
}) => {
  const { t } = useKubevirtTranslation();

  return (
    <Stack className="virt-platform-capabilities-card-layout" hasGutter>
      <StackItem className="virt-platform-capabilities-card-layout__part-intro">
        <Content component={ContentVariants.p}>
          {t(
            'When you install the recommended bundle for virtualization, OpenShift Virtualization applies and maintains configured objects for each feature using recommended best practices.',
          )}
        </Content>
        <Content
          className="virt-platform-capabilities-card-layout__part-intro-note"
          component={ContentVariants.small}
        >
          {t('You can opt out per feature or object if you prefer to manage settings yourself.')}
        </Content>
      </StackItem>
      <StackItem>
        <CapabilityInventoryTable
          canManageAutopilot={canManageAutopilot}
          copyVariant="enforcement"
          inventorySearch={inventorySearch}
          items={items}
          onAllowAutopilot={onResumeEnforcement}
          onRequestAssetOptOut={onRequestAssetOptOut}
          onRequestManualControl={onRequestManualControl}
          onRequestOperatorOptOut={onRequestOperatorOptOut}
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
