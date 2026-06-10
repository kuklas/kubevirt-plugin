import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Content, ContentVariants, Stack, StackItem } from '@patternfly/react-core';

import { CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';

import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityInventoryTable from './CapabilityInventoryTable';
import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';

type CapabilityOperatorsOnlyInventoryProps = {
  canManageAutopilot: boolean;
  inventorySearch?: string;
  items: CapabilityInventoryItem[];
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestOperatorOptOut: (target: OperatorAutopilotOptOutTarget) => void;
  onRequestOperatorUninstall: (target: OperatorUninstallTarget) => void;
  onRequestUninstallAll: (capability: CapabilityInventoryItem) => void;
};

const CapabilityOperatorsOnlyInventory: FC<CapabilityOperatorsOnlyInventoryProps> = ({
  canManageAutopilot,
  inventorySearch = '',
  items,
  onRequestAssetOptOut,
  onRequestOperatorOptOut,
  onRequestOperatorUninstall,
  onRequestUninstallAll,
}) => {
  const { t } = useKubevirtTranslation();

  return (
    <Stack
      className="virt-platform-capabilities-card-layout virt-platform-capabilities-card-layout--bundle"
      hasGutter
    >
      <StackItem className="virt-platform-capabilities-card-layout__part-intro">
        <Content component={ContentVariants.p}>
          {t(
            'Install the recommended operator bundle to enable virtualization features on your cluster. Expand a feature to review individual operators and installation status.',
          )}
        </Content>
      </StackItem>
      <StackItem>
        <CapabilityInventoryTable
          canManageAutopilot={canManageAutopilot}
          copyVariant="operators-only"
          inventorySearch={inventorySearch}
          items={items}
          onAllowAutopilot={() => undefined}
          onRequestAssetOptOut={onRequestAssetOptOut}
          onRequestOperatorOptOut={onRequestOperatorOptOut}
          onRequestOperatorUninstall={onRequestOperatorUninstall}
          onRequestOptOut={() => undefined}
          onRequestUninstallAll={onRequestUninstallAll}
        />
      </StackItem>
    </Stack>
  );
};

export default CapabilityOperatorsOnlyInventory;
