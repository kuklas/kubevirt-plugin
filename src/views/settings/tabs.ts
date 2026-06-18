import { FC } from 'react';
import { TFunction } from 'i18next';

import ClusterTab from './tabs/ClusterTab/ClusterTab';
import { getRecommendedInventoryTitle } from './tabs/ClusterTab/components/VirtualizationFeaturesSection/VirtPlatformCapabilitiesPrototype/utils/getRecommendedInventoryTitle';
import {
  InventoryLayoutVariantId,
  SettingsTabsLayoutMode,
} from './tabs/ClusterTab/components/VirtualizationFeaturesSection/VirtPlatformCapabilitiesPrototype/utils/inventoryLayoutVariants';
import FeaturesConfigurationTab from './tabs/FeaturesConfigurationTab/FeaturesConfigurationTab';
import PreviewFeaturesTab from './tabs/PreviewFeaturesTab/PreviewFeaturesTab';
import RecommendedVirtualizationFeaturesTab from './tabs/RecommendedVirtualizationFeaturesTab/RecommendedVirtualizationFeaturesTab';
import UserTab from './tabs/UserTab/UserTab';

export const SETTINGS_TABS = {
  CLUSTER: 'cluster',
  FEATURES: 'features',
  FEATURES_CONFIGURATION: 'features-configuration',
  RECOMMENDED_VIRTUALIZATION_FEATURES: 'recommended-virtualization-features',
  USER: 'user',
} as const;

export type SettingsTab = (typeof SETTINGS_TABS)[keyof typeof SETTINGS_TABS];

export const SETTINGS_TABS_ARRAY: SettingsTab[] = Object.values(SETTINGS_TABS);

export type SettingsTabConfig = {
  Component: FC;
  dataTest: string;
  isEnabled: boolean;
  name: SettingsTab;
  title: string;
};

export const getTabs = (
  isAdmin: boolean,
  t: TFunction,
  layoutMode: SettingsTabsLayoutMode = 'default',
  layoutVariantId?: InventoryLayoutVariantId,
): SettingsTabConfig[] => {
  const clusterTab: SettingsTabConfig = {
    Component: ClusterTab,
    dataTest: 'cluster-settings',
    isEnabled: isAdmin,
    name: SETTINGS_TABS.CLUSTER,
    title: t('Cluster'),
  };

  const userTab: SettingsTabConfig = {
    Component: UserTab,
    dataTest: 'user-settings',
    isEnabled: true,
    name: SETTINGS_TABS.USER,
    title: t('User'),
  };

  const previewFeaturesTab: SettingsTabConfig = {
    Component: PreviewFeaturesTab,
    dataTest: 'preview-features',
    isEnabled: isAdmin,
    name: SETTINGS_TABS.FEATURES,
    title: t('Preview features'),
  };

  if (layoutMode === 'features-configuration') {
    return [
      clusterTab,
      userTab,
      {
        Component: FeaturesConfigurationTab,
        dataTest: 'features-configuration',
        isEnabled: isAdmin,
        name: SETTINGS_TABS.FEATURES_CONFIGURATION,
        title: t('Capabilities configuration'),
      },
    ];
  }

  if (layoutMode === 'recommended-virtualization-features') {
    return [
      clusterTab,
      userTab,
      {
        Component: RecommendedVirtualizationFeaturesTab,
        dataTest: 'recommended-virtualization-features',
        isEnabled: isAdmin,
        name: SETTINGS_TABS.RECOMMENDED_VIRTUALIZATION_FEATURES,
        title: layoutVariantId
          ? getRecommendedInventoryTitle(layoutVariantId, t)
          : t('Recommended features'),
      },
      previewFeaturesTab,
    ];
  }

  return [clusterTab, userTab, previewFeaturesTab];
};
