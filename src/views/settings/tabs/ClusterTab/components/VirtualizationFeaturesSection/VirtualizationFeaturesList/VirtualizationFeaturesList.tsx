import React, { FC } from 'react';

import VirtPlatformCapabilitiesSection from '@settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/VirtPlatformCapabilitiesPrototype/VirtPlatformCapabilitiesSection';

import { VirtualizationFeaturesContextProvider } from '../utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';

const VirtualizationFeaturesList: FC = () => {
  return (
    <VirtualizationFeaturesContextProvider>
      <VirtPlatformCapabilitiesSection />
    </VirtualizationFeaturesContextProvider>
  );
};

export default VirtualizationFeaturesList;
