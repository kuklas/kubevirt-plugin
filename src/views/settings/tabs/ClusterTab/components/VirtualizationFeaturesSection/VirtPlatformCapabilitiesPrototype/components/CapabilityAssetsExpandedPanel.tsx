import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Flex, FlexItem, Stack, StackItem } from '@patternfly/react-core';

import { CapabilityId, CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';

import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityOperatorIssueLinks from './CapabilityOperatorIssueLinks';
import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';
import CapabilityOperatorsExpandedSection from './CapabilityOperatorsExpandedSection';
import CapabilityTableRowActions from './CapabilityTableRowActions';
type CapabilityAssetsExpandedPanelProps = {
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  disabledAssets: Record<string, boolean>;
  onAllowAutopilot: (id: CapabilityId) => void;
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestOperatorOptOut: (target: OperatorAutopilotOptOutTarget) => void;
  onRequestOperatorUninstall: (target: OperatorUninstallTarget) => void;
  onRequestOptOut: (capability: CapabilityInventoryItem) => void;
  onToggleAssetAutopilot: (assetName: string, enabled: boolean) => void;
};

const CapabilityAssetsExpandedPanel: FC<CapabilityAssetsExpandedPanelProps> = ({
  canManageAutopilot,
  capability,
  disabledAssets,
  onAllowAutopilot,
  onRequestAssetOptOut,
  onRequestOperatorOptOut,
  onRequestOperatorUninstall,
  onRequestOptOut,
  onToggleAssetAutopilot,
}) => {
  const { t } = useKubevirtTranslation();
  const showIssueLinks =
    capability.installStatus === 'degraded' || capability.installStatus === 'installing';

  return (
    <div className="virt-platform-capability-assets-panel">
      <Stack hasGutter>
        <StackItem>
          <Flex alignItems={{ default: 'alignItemsCenter' }} gap={{ default: 'gapSm' }}>
            <FlexItem>{t('Autopilot')}</FlexItem>
            <FlexItem>
              <CapabilityTableRowActions
                canManageAutopilot={canManageAutopilot}
                capability={capability}
                onAllowAutopilot={onAllowAutopilot}
                onRequestOptOut={onRequestOptOut}
              />
            </FlexItem>
          </Flex>
        </StackItem>
        <StackItem>
          <CapabilityOperatorsExpandedSection
            canManageAutopilot={canManageAutopilot}
            capability={capability}
            disabledAssets={disabledAssets}
            onRequestAssetOptOut={onRequestAssetOptOut}
            onRequestOperatorOptOut={onRequestOperatorOptOut}
            onRequestOperatorUninstall={onRequestOperatorUninstall}
            onToggleAssetAutopilot={onToggleAssetAutopilot}
          />
        </StackItem>
        {showIssueLinks && (
          <StackItem>
            <CapabilityOperatorIssueLinks capability={capability} compact />
          </StackItem>
        )}
      </Stack>
    </div>
  );
};

export default CapabilityAssetsExpandedPanel;
