import React, { FC } from 'react';

import ErrorAlert from '@kubevirt-utils/components/ErrorAlert/ErrorAlert';
import useHyperConvergeConfiguration from '@kubevirt-utils/hooks/useHyperConvergeConfiguration';
import { useKubevirtCSVDetails } from '@overview/utils/hooks/useKubevirtCSVDetails';
import { isNewBadgeNeeded } from '@overview/utils/utils';
import { Card, Divider } from '@patternfly/react-core';
import { useSettingsCluster } from '@settings/context/SettingsClusterContext';

import GeneralInformation from './components/GeneralInformation/GeneralInformation';
import GeneralSettings from './components/GeneralSettings/GeneralSettings';
import GuestManagementSection from './components/GuestManagmentSection/GuestManagementSection';
import PersistentReservationSection from './components/PersistentReservationSection/PersistentReservationSection';
import ResourceManagementSection from './components/ResourceManagementSection/ResourceManagementSection';
import { VirtualizationFeaturesContextProvider } from './components/VirtualizationFeaturesSection/utils/VirtualizationFeaturesContext/VirtualizationFeaturesContext';
import { useVirtCapabilityDemo } from './components/VirtualizationFeaturesSection/VirtPlatformCapabilitiesPrototype/context/VirtCapabilityDemoContext';
import {
  hidesClusterVirtualizationFeaturesSection,
  isFeaturesConfigurationTabLayout,
} from './components/VirtualizationFeaturesSection/VirtPlatformCapabilitiesPrototype/utils/inventoryLayoutVariants';
import VirtualizationFeaturesList from './components/VirtualizationFeaturesSection/VirtualizationFeaturesList/VirtualizationFeaturesList';

const ClusterTab: FC = () => {
  const cluster = useSettingsCluster();
  const hyperConvergeConfiguration = useHyperConvergeConfiguration(cluster);
  const error = hyperConvergeConfiguration?.[2];
  const { installedCSV, ...CSVDetails } = useKubevirtCSVDetails(cluster);
  const newBadge = isNewBadgeNeeded(installedCSV);
  const { layoutVariantId } = useVirtCapabilityDemo();
  const hideVirtualizationFeaturesSection =
    hidesClusterVirtualizationFeaturesSection(layoutVariantId);
  const useFeaturesConfigurationTabLayout = isFeaturesConfigurationTabLayout(layoutVariantId);

  return (
    <>
      <VirtualizationFeaturesContextProvider>
        <Card variant="secondary">
          <GeneralInformation {...CSVDetails} />
        </Card>
        {!hideVirtualizationFeaturesSection && (
          <>
            <Divider className="settings-tab__section-divider" />
            <VirtualizationFeaturesList />
          </>
        )}
      </VirtualizationFeaturesContextProvider>
      <Divider className="settings-tab__section-divider" />
      <GeneralSettings
        hideAdvancedCDROMFeatures={useFeaturesConfigurationTabLayout}
        hyperConvergeConfiguration={hyperConvergeConfiguration}
        newBadge={newBadge}
      />
      <Divider className="settings-tab__section-divider" />
      <GuestManagementSection
        hyperConvergeConfiguration={hyperConvergeConfiguration}
        newBadge={newBadge}
      />
      <Divider className="settings-tab__section-divider" />
      <ResourceManagementSection
        hyperConvergeConfiguration={hyperConvergeConfiguration}
        newBadge={newBadge}
      />
      {!useFeaturesConfigurationTabLayout && (
        <>
          <Divider className="settings-tab__section-divider" />
          <PersistentReservationSection hyperConvergeConfiguration={hyperConvergeConfiguration} />
        </>
      )}
      <ErrorAlert error={error} />
    </>
  );
};

export default ClusterTab;
