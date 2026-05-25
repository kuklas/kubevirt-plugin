import React, { FC } from 'react';

import ExpandSectionWithCustomToggle from '@kubevirt-utils/components/ExpandSectionWithCustomToggle/ExpandSectionWithCustomToggle';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Stack, StackItem } from '@patternfly/react-core';
import { CLUSTER_TAB_IDS } from '@settings/search/constants';

import CapabilityInventory from './components/CapabilityInventory';
import PlatformManagementMode from './components/PlatformManagementMode';
import { VirtPlatformCapabilitiesAutopilotProvider } from './context/VirtPlatformCapabilitiesAutopilotContext';

import './virt-platform-capabilities.scss';

const VirtPlatformCapabilitiesSection: FC = () => {
  const { t } = useKubevirtTranslation();

  return (
    <VirtPlatformCapabilitiesAutopilotProvider>
      <ExpandSectionWithCustomToggle
        className="virt-platform-capabilities-section"
        customContent={<PlatformManagementMode />}
        id="virt-platform-capabilities-section"
        isIndented
        searchItemId={CLUSTER_TAB_IDS.virtualizationFeatures}
        toggleClassname="ExpandSection"
        toggleContent={t('Platform capabilities')}
      >
        <Stack hasGutter>
          <StackItem>
            <CapabilityInventory />
          </StackItem>
        </Stack>
      </ExpandSectionWithCustomToggle>
    </VirtPlatformCapabilitiesAutopilotProvider>
  );
};

export default VirtPlatformCapabilitiesSection;
