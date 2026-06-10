import React, { FC, useCallback, useState } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Content, ContentVariants, Stack, StackItem } from '@patternfly/react-core';

import { CapabilityId, CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityCatalogCard from './CapabilityCatalogCard';
import CapabilityCatalogDetailPage from './CapabilityCatalogDetailPage';
import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';

type CapabilityCatalogInventoryProps = {
  canManageAutopilot: boolean;
  items: CapabilityInventoryItem[];
  onAllowAutopilot: (id: CapabilityId) => void;
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestManualControl: (capability: CapabilityInventoryItem) => void;
  onRequestOperatorOptOut: (target: OperatorAutopilotOptOutTarget) => void;
  onRequestOperatorUninstall: (target: OperatorUninstallTarget) => void;
  onRequestUninstallAll: (capability: CapabilityInventoryItem) => void;
  onRequestViewConfiguration: (target: AssetConfigViewTarget) => void;
  onResumeEnforcement: (id: CapabilityId) => void;
};

const CapabilityCatalogInventory: FC<CapabilityCatalogInventoryProps> = ({
  canManageAutopilot,
  items,
  onAllowAutopilot,
  onRequestAssetOptOut,
  onRequestManualControl,
  onRequestOperatorOptOut,
  onRequestOperatorUninstall,
  onRequestUninstallAll,
  onRequestViewConfiguration,
  onResumeEnforcement,
}) => {
  const { t } = useKubevirtTranslation();
  const [selectedCapability, setSelectedCapability] = useState<CapabilityInventoryItem | null>(
    null,
  );

  const handleCloseDetail = useCallback(() => setSelectedCapability(null), []);

  if (selectedCapability) {
    return (
      <CapabilityCatalogDetailPage
        canManageAutopilot={canManageAutopilot}
        capability={selectedCapability}
        onAllowAutopilot={onAllowAutopilot}
        onClose={handleCloseDetail}
        onRequestAssetOptOut={onRequestAssetOptOut}
        onRequestManualControl={onRequestManualControl}
        onRequestOperatorOptOut={onRequestOperatorOptOut}
        onRequestOperatorUninstall={onRequestOperatorUninstall}
        onRequestUninstallAll={onRequestUninstallAll}
        onRequestViewConfiguration={onRequestViewConfiguration}
        onResumeEnforcement={onResumeEnforcement}
      />
    );
  }

  return (
    <Stack className="virt-platform-capabilities-card-layout" hasGutter>
      <StackItem className="virt-platform-capabilities-card-layout__part-intro">
        <Content component={ContentVariants.p}>
          {t(
            'When you install the recommended bundle for virtualization, OpenShift Virtualization applies and maintains configured objects for each feature using recommended best practices.',
          )}
        </Content>
      </StackItem>
      <StackItem>
        {items.length === 0 ? (
          <Content component={ContentVariants.p}>{t('No matching features or operators')}</Content>
        ) : (
          <div
            aria-label={t('Recommended virtualization capabilities')}
            className="virt-platform-capability-catalog__grid"
            role="list"
          >
            {items.map((capability) => (
              <div key={capability.id} role="listitem">
                <CapabilityCatalogCard capability={capability} onSelect={setSelectedCapability} />
              </div>
            ))}
          </div>
        )}
      </StackItem>
    </Stack>
  );
};

export default CapabilityCatalogInventory;
