import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Content, ContentVariants, Stack, StackItem } from '@patternfly/react-core';

import { CapabilityId, CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityInventoryTable from './CapabilityInventoryTable';
import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';

type CapabilityOperatorBundleManagedInventoryProps = {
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

const CapabilityOperatorBundleManagedInventory: FC<
  CapabilityOperatorBundleManagedInventoryProps
> = ({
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
    <Stack
      className="virt-platform-capabilities-card-layout virt-platform-capabilities-card-layout--bundle-managed"
      hasGutter
    >
      <StackItem className="virt-platform-capabilities-card-layout__part-intro">
        <Content component={ContentVariants.p}>
          {t(
            'Install the recommended operator bundle to enable virtualization features on your cluster. When operators are installed, OpenShift Virtualization applies and maintains recommended settings for each feature.',
          )}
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
    </Stack>
  );
};

export default CapabilityOperatorBundleManagedInventory;
