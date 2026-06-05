import React, { FC } from 'react';

import ExpandSectionWithCustomToggle from '@kubevirt-utils/components/ExpandSectionWithCustomToggle/ExpandSectionWithCustomToggle';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Flex, FlexItem, Tooltip } from '@patternfly/react-core';
import { WarningTriangleIcon } from '@patternfly/react-icons';
import useIsExpandedAndHighlighted from '@settings/ExpandSection/hooks/useIsExpandedAndHighlighted';
import { CLUSTER_TAB_IDS } from '@settings/search/constants';

import CapabilityInventory from './components/CapabilityInventory';
import { VirtPlatformCapabilitiesAutopilotProvider } from './context/VirtPlatformCapabilitiesAutopilotContext';
import { useCapabilityInventory } from './utils/useCapabilityInventory';

import './virt-platform-capabilities.scss';

const VirtPlatformCapabilitiesSectionContent: FC = () => {
  const { t } = useKubevirtTranslation();
  const { isExpanded, setIsExpanded } = useIsExpandedAndHighlighted(
    CLUSTER_TAB_IDS.virtualizationFeatures,
  );
  const { hasCapabilityErrors, loaded } = useCapabilityInventory();

  const sectionErrorTooltip = t(
    'One or more operators failed or autopilot could not apply managed assets. Expand the section for details.',
  );

  return (
    <ExpandSectionWithCustomToggle
      toggleContent={
        <Flex
          alignItems={{ default: 'alignItemsCenter' }}
          className="virt-platform-capabilities-section__toggle-content"
          gap={{ default: 'gapMd' }}
        >
          <FlexItem>{t('Virtualization features')}</FlexItem>
          {loaded && hasCapabilityErrors && (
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
