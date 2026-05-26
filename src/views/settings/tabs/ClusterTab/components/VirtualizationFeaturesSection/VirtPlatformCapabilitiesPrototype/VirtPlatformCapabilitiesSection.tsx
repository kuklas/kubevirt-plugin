import React, { FC } from 'react';

import ExpandSectionWithCustomToggle from '@kubevirt-utils/components/ExpandSectionWithCustomToggle/ExpandSectionWithCustomToggle';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Flex, FlexItem, Label, Stack, StackItem } from '@patternfly/react-core';
import useIsExpandedAndHighlighted from '@settings/ExpandSection/hooks/useIsExpandedAndHighlighted';
import { CLUSTER_TAB_IDS } from '@settings/search/constants';

import CapabilityInventory from './components/CapabilityInventory';
import PlatformManagementMode from './components/PlatformManagementMode';
import PlatformManagementModeSummary from './components/PlatformManagementModeSummary';
import { VirtPlatformCapabilitiesAutopilotProvider } from './context/VirtPlatformCapabilitiesAutopilotContext';
import { useCapabilityInventory } from './utils/useCapabilityInventory';

import './virt-platform-capabilities.scss';

const VirtPlatformCapabilitiesSectionContent: FC = () => {
  const { t } = useKubevirtTranslation();
  const { isExpanded, setIsExpanded } = useIsExpandedAndHighlighted(
    CLUSTER_TAB_IDS.virtualizationFeatures,
  );
  const { hasDegradedCapabilities, loaded } = useCapabilityInventory();

  return (
    <ExpandSectionWithCustomToggle
      toggleContent={
        <Flex
          alignItems={{ default: 'alignItemsCenter' }}
          className="virt-platform-capabilities-section__toggle-content"
          gap={{ default: 'gapMd' }}
        >
          <FlexItem>{t('Platform capabilities')}</FlexItem>
          {loaded && hasDegradedCapabilities && (
            <FlexItem>
              <Label color="red" isCompact>
                {t('Needs attention')}
              </Label>
            </FlexItem>
          )}
          {!isExpanded && (
            <FlexItem>
              <PlatformManagementModeSummary />
            </FlexItem>
          )}
        </Flex>
      }
      className="virt-platform-capabilities-section"
      id="virt-platform-capabilities-section"
      isExpanded={isExpanded}
      isIndented
      onToggle={setIsExpanded}
      searchItemId={CLUSTER_TAB_IDS.virtualizationFeatures}
      toggleClassname="ExpandSection"
    >
      <Stack hasGutter>
        {isExpanded && (
          <StackItem className="virt-platform-management-mode-expanded">
            <PlatformManagementMode />
          </StackItem>
        )}
        <StackItem>
          <CapabilityInventory />
        </StackItem>
      </Stack>
    </ExpandSectionWithCustomToggle>
  );
};

const VirtPlatformCapabilitiesSection: FC = () => (
  <VirtPlatformCapabilitiesAutopilotProvider>
    <VirtPlatformCapabilitiesSectionContent />
  </VirtPlatformCapabilitiesAutopilotProvider>
);

export default VirtPlatformCapabilitiesSection;
