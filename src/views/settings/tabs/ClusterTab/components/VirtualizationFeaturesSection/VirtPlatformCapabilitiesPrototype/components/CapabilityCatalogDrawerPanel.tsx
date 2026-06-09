import React, { FC } from 'react';

import { documentationURL } from '@kubevirt-utils/constants/documentation';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Content, ContentVariants, Divider, Stack, StackItem, Title } from '@patternfly/react-core';
import SettingsLink from '@settings/context/SettingsLink';
import { useVirtPlatformCapabilitiesAutopilot } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/VirtPlatformCapabilitiesPrototype/context/VirtPlatformCapabilitiesAutopilotContext';

import { shouldShowCapabilityEnforcementSection } from '../utils/getCapabilityEnforcementDisplay';
import { CapabilityId, CapabilityInventoryItem, OperatorUninstallTarget } from '../utils/types';

import { AssetConfigViewTarget } from './AutopilotAssetConfigChangesModal';
import { AssetAutopilotOptOutTarget } from './CapabilityAssetOptOutModal';
import CapabilityCardEnforcementSection from './CapabilityCardEnforcementSection';
import { OperatorAutopilotOptOutTarget } from './CapabilityOperatorOptOutModal';
import CapabilityOperatorsExpandedSection from './CapabilityOperatorsExpandedSection';

type CapabilityCatalogDrawerPanelProps = {
  canManageAutopilot: boolean;
  capability: CapabilityInventoryItem;
  onRequestAssetOptOut: (target: AssetAutopilotOptOutTarget) => void;
  onRequestOperatorOptOut: (target: OperatorAutopilotOptOutTarget) => void;
  onRequestOperatorUninstall: (target: OperatorUninstallTarget) => void;
  onRequestViewConfiguration: (target: AssetConfigViewTarget) => void;
  onResumeEnforcement: (id: CapabilityId) => void;
};

const CapabilityCatalogDrawerPanel: FC<CapabilityCatalogDrawerPanelProps> = ({
  canManageAutopilot,
  capability,
  onRequestAssetOptOut,
  onRequestOperatorOptOut,
  onRequestOperatorUninstall,
  onRequestViewConfiguration,
  onResumeEnforcement,
}) => {
  const { t } = useKubevirtTranslation();
  const { disabledAssetsById, setAssetAutopilotEnabled } = useVirtPlatformCapabilitiesAutopilot();
  const disabledAssets = disabledAssetsById?.[capability.id] ?? {};
  const showEnforcement = shouldShowCapabilityEnforcementSection(capability);

  return (
    <Stack className="virt-platform-capability-catalog__drawer-panel" hasGutter>
      <StackItem>
        <Content component={ContentVariants.p}>{capability.description}</Content>
      </StackItem>
      <StackItem>
        <Title headingLevel="h4">{t('Benefits')}</Title>
        <Content component={ContentVariants.p}>{capability.helpBody}</Content>
      </StackItem>
      {showEnforcement && (
        <StackItem>
          <Divider />
          <CapabilityCardEnforcementSection
            canManageAutopilot={canManageAutopilot}
            capability={capability}
            onRequestAssetOptOut={onRequestAssetOptOut}
            onRequestViewConfiguration={onRequestViewConfiguration}
            onResumeEnforcement={onResumeEnforcement}
          />
        </StackItem>
      )}
      <StackItem>
        <Divider />
        <CapabilityOperatorsExpandedSection
          onToggleAssetAutopilot={(assetName, enabled) =>
            setAssetAutopilotEnabled(capability.id, assetName, enabled)
          }
          canManageAutopilot={canManageAutopilot}
          capability={capability}
          copyVariant="enforcement"
          disabledAssets={disabledAssets}
          onRequestAssetOptOut={onRequestAssetOptOut}
          onRequestOperatorOptOut={onRequestOperatorOptOut}
          onRequestOperatorUninstall={onRequestOperatorUninstall}
          onRequestViewConfiguration={onRequestViewConfiguration}
        />
      </StackItem>
      <StackItem>
        <SettingsLink forceExternal showExternalIcon to={documentationURL.VIRT_AUTOPILOT_MANAGING}>
          {t('Learn more about {{feature}}', { feature: capability.title })}
        </SettingsLink>
      </StackItem>
    </Stack>
  );
};

export default CapabilityCatalogDrawerPanel;
