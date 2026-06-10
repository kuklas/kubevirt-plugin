import React, { FC } from 'react';

import { VirtualizationFeaturesContextProvider } from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';
import VirtPlatformCapabilitiesSection from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/VirtPlatformCapabilitiesPrototype/VirtPlatformCapabilitiesSection';

import './recommended-virtualization-features-tab.scss';

const RecommendedVirtualizationFeaturesTab: FC = () => (
  <div
    className="recommended-virtualization-features-tab"
    data-test="recommended-virtualization-features"
  >
    <VirtualizationFeaturesContextProvider>
      <VirtPlatformCapabilitiesSection variant="standalone" />
    </VirtualizationFeaturesContextProvider>
  </div>
);

export default RecommendedVirtualizationFeaturesTab;
