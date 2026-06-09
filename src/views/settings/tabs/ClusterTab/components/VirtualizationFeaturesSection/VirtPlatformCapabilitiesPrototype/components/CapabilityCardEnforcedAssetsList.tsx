import React, { FC, useCallback, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Flex, FlexItem, Stack, StackItem, Title } from '@patternfly/react-core';
import { useVirtualizationFeaturesContext } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { useVirtPlatformCapabilitiesAutopilot } from '../context/VirtPlatformCapabilitiesAutopilotContext';
import { getOperatorInstallStatus } from '../utils/getOperatorInstallStatus';
import { isPerAssetManagementEnabled } from '../utils/isPerAssetManagementEnabled';
import { resolveCapabilityAssetStates } from '../utils/resolveCapabilityAssetStates';
import { CapabilityInventoryItem } from '../utils/types';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import CapabilityAssetActionsMenu from './CapabilityAssetActionsMenu';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import EnforcedAssetStatusLabel from './EnforcedAssetStatusLabel';

type CapabilityCardEnforcedAssetsListProps = {
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestViewConfiguration: (target: AssetConfigViewTarget) => void;
};

const CapabilityCardEnforcedAssetsList: FC<CapabilityCardEnforcedAssetsListProps> = ({
  canManageAutopilot,
  capability,
  onRequestAssetOptOut,
  onRequestViewConfiguration,
}) => {
  const { t } = useKubevirtTranslation();
  const { scenarioId } = useVirtCapabilityDemo();
  const isLiveScenario = scenarioId === 'live';
  const { operatorDetailsMap } = useVirtualizationFeaturesContext();
  const { disabledAssetsById, disabledOperatorsById, setAssetAutopilotEnabled } =
    useVirtPlatformCapabilitiesAutopilot();

  const disabledAssets = disabledAssetsById[capability.id] ?? {};
  const disabledOperators = disabledOperatorsById[capability.id];

  const assets = useMemo(
    () => resolveCapabilityAssetStates(capability, disabledAssets, disabledOperators),
    [capability, disabledAssets, disabledOperators],
  );

  const handleToggleAssetAutopilot = useCallback(
    (assetName: string, enabled: boolean) => {
      setAssetAutopilotEnabled(capability.id, assetName, enabled);
    },
    [capability.id, setAssetAutopilotEnabled],
  );

  if (assets.length === 0) {
    return null;
  }

  return (
    <Stack className="virt-platform-capability-card__enforced-assets" hasGutter>
      <StackItem>
        <Title className="virt-platform-capability-card__section-label" headingLevel="h6">
          {t('Configured objects')}
        </Title>
      </StackItem>
      <StackItem>
        <ul className="virt-platform-capability-card__enforced-assets-list">
          {assets.map((asset) => {
            const operatorAutopilotEnabled = !disabledOperators?.[asset.operatorName];
            const operatorInstallStatus = isLiveScenario
              ? getOperatorInstallStatus(asset.operatorName, operatorDetailsMap)
              : capability.installStatus;

            return (
              <li className="virt-platform-capability-card__enforced-assets-item" key={asset.asset}>
                <Flex
                  alignItems={{ default: 'alignItemsCenter' }}
                  gap={{ default: 'gapSm' }}
                  justifyContent={{ default: 'justifyContentSpaceBetween' }}
                >
                  <FlexItem className="virt-platform-capability-card__enforced-assets-object">
                    <span className="virt-platform-capability-card__enforced-assets-name">
                      {asset.asset}
                    </span>
                  </FlexItem>
                  <FlexItem shrink={{ default: 'shrink' }}>
                    <Flex alignItems={{ default: 'alignItemsCenter' }} gap={{ default: 'gapSm' }}>
                      <FlexItem>
                        <EnforcedAssetStatusLabel status={asset.status} />
                      </FlexItem>
                      <FlexItem>
                        <CapabilityAssetActionsMenu
                          perAssetManagementEnabled={isPerAssetManagementEnabled(
                            capability,
                            operatorAutopilotEnabled,
                            operatorInstallStatus,
                          )}
                          asset={asset}
                          canManageAutopilot={canManageAutopilot}
                          capability={capability}
                          copyVariant="enforcement"
                          disabledAssets={disabledAssets}
                          onRequestAssetOptOut={onRequestAssetOptOut}
                          onRequestViewConfiguration={onRequestViewConfiguration}
                          onToggleAssetAutopilot={handleToggleAssetAutopilot}
                          operatorAutopilotEnabled={operatorAutopilotEnabled}
                        />
                      </FlexItem>
                    </Flex>
                  </FlexItem>
                </Flex>
              </li>
            );
          })}
        </ul>
      </StackItem>
    </Stack>
  );
};

export default CapabilityCardEnforcedAssetsList;
