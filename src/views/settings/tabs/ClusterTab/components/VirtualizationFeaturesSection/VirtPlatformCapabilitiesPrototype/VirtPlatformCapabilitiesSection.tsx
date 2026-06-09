import React, { FC } from 'react';

import ExpandSectionWithCustomToggle from '@kubevirt-utils/components/ExpandSectionWithCustomToggle/ExpandSectionWithCustomToggle';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Flex, FlexItem, Tooltip } from '@patternfly/react-core';
import { WarningTriangleIcon } from '@patternfly/react-icons';
import useIsExpandedAndHighlighted from '@settings/ExpandSection/hooks/useIsExpandedAndHighlighted';
import { CLUSTER_TAB_IDS } from '@settings/search/constants';

import CapabilityFeaturesInstallSummaryText from './components/CapabilityFeaturesInstallSummaryText';
import CapabilityInventory from './components/CapabilityInventory';
import { useVirtCapabilityDemo } from './context/VirtCapabilityDemoContext';
import { VirtPlatformCapabilitiesAutopilotProvider } from './context/VirtPlatformCapabilitiesAutopilotContext';
import { useCapabilityInventory } from './utils/useCapabilityInventory';

import './virt-platform-capabilities.scss';

const VirtPlatformCapabilitiesSectionContent: FC = () => {
  const { t } = useKubevirtTranslation();
  const { layoutVariantId } = useVirtCapabilityDemo();
  const { isExpanded, setIsExpanded } = useIsExpandedAndHighlighted(
    CLUSTER_TAB_IDS.virtualizationFeatures,
  );
  const { counts, hasCapabilityErrors, loaded } = useCapabilityInventory();
  const isCardLayout = layoutVariantId === 'capability-cards';

  const sectionErrorTooltip = t(
    'One or more operators failed or autopilot could not apply configured objects. Expand the section for details.',
  );

  return (
    <ExpandSectionWithCustomToggle
      toggleContent={
        <Flex
          alignItems={{ default: 'alignItemsCenter' }}
          className="virt-platform-capabilities-section__toggle-content"
          gap={{ default: 'gapMd' }}
        >
          <FlexItem>{t('Recommended virtualization features')}</FlexItem>
          {loaded && counts.total > 0 && (
            <FlexItem>
              <CapabilityFeaturesInstallSummaryText
                installed={counts.healthy}
                total={counts.total}
              />
            </FlexItem>
          )}
          {loaded && hasCapabilityErrors && !isCardLayout && (
            <FlexItem>
              <Tooltip content={sectionErrorTooltip}>
                <WarningTriangleIcon
                  aria-label={sectionErrorTooltip}
                  className="virt-platform-capabilities-section__error-icon"
                  color="var(--pf-t--global--icon--color--status--warning--default)"
                />
              </Tooltip>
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
      <CapabilityInventory />
    </ExpandSectionWithCustomToggle>
  );
};

const VirtPlatformCapabilitiesSection: FC = () => (
  <VirtPlatformCapabilitiesAutopilotProvider>
    <VirtPlatformCapabilitiesSectionContent />
  </VirtPlatformCapabilitiesAutopilotProvider>
);

export default VirtPlatformCapabilitiesSection;
