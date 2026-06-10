import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Button, Flex, FlexItem, Title } from '@patternfly/react-core';
import { ArrowLeftIcon } from '@patternfly/react-icons';

import { CapabilityId, CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityCatalogCardIcon from './CapabilityCatalogCardIcon';
import CapabilityCatalogDrawerPanel from './CapabilityCatalogDrawerPanel';
import CapabilityInventoryTableRowActionsMenu from './CapabilityInventoryTableRowActionsMenu';
import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';

type CapabilityCatalogDetailPageProps = {
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  onAllowAutopilot: (id: CapabilityId) => void;
  onClose: () => void;
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestManualControl: (capability: CapabilityInventoryItem) => void;
  onRequestOperatorOptOut: (target: OperatorAutopilotOptOutTarget) => void;
  onRequestOperatorUninstall: (target: OperatorUninstallTarget) => void;
  onRequestUninstallAll: (capability: CapabilityInventoryItem) => void;
  onRequestViewConfiguration: (target: AssetConfigViewTarget) => void;
  onResumeEnforcement: (id: CapabilityId) => void;
};

const CapabilityCatalogDetailPage: FC<CapabilityCatalogDetailPageProps> = ({
  canManageAutopilot,
  capability,
  onAllowAutopilot,
  onClose,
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
    <div className="virt-platform-capability-catalog__detail" data-test="capability-catalog-detail">
      <div className="virt-platform-capability-catalog__detail-toolbar">
        <Button icon={<ArrowLeftIcon />} onClick={onClose} variant="link">
          {t('Back to recommended capabilities')}
        </Button>
      </div>
      <div className="virt-platform-capability-catalog__detail-header">
        <Flex alignItems={{ default: 'alignItemsCenter' }} gap={{ default: 'gapMd' }} wrap="wrap">
          <FlexItem>
            <CapabilityCatalogCardIcon capabilityId={capability.id} />
          </FlexItem>
          <FlexItem grow={{ default: 'grow' }}>
            <Title headingLevel="h1">{capability.title}</Title>
            <span className="virt-platform-capability-catalog__detail-vendor">
              {t('by Red Hat')}
            </span>
          </FlexItem>
          <FlexItem>
            <CapabilityInventoryTableRowActionsMenu
              canManageAutopilot={canManageAutopilot}
              capability={capability}
              copyVariant="enforcement"
              onAllowAutopilot={onAllowAutopilot}
              onRequestManualControl={onRequestManualControl}
              onRequestOptOut={onRequestManualControl}
              onRequestUninstallAll={onRequestUninstallAll}
              onResumeEnforcement={onResumeEnforcement}
            />
          </FlexItem>
        </Flex>
      </div>
      <div className="virt-platform-capability-catalog__detail-body">
        <CapabilityCatalogDrawerPanel
          canManageAutopilot={canManageAutopilot}
          capability={capability}
          onRequestAssetOptOut={onRequestAssetOptOut}
          onRequestOperatorOptOut={onRequestOperatorOptOut}
          onRequestOperatorUninstall={onRequestOperatorUninstall}
          onRequestViewConfiguration={onRequestViewConfiguration}
          onResumeEnforcement={onResumeEnforcement}
        />
      </div>
    </div>
  );
};

export default CapabilityCatalogDetailPage;
